"use server";

import { eq } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/lib/auth";
import { cartItemsSchema, quoteCart } from "@/lib/cart";
import { getDb, schema } from "@/lib/db";
import { getMarket } from "@/lib/market";
import { newOrderReference } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getCheckoutAvailability, getStripe } from "@/lib/stripe";
import { getAllProducts } from "@/lib/catalog";

export type StartCheckoutResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Creates a pending order and a Stripe Checkout Session from the cart.
 * Prices, currency and shipping are recomputed on the server; the browser only
 * supplies product ids and quantities. The order is marked paid exclusively by
 * the verified Stripe webhook — never by this action or the success page.
 */
export async function startCheckout(rawItems: unknown): Promise<StartCheckoutResult> {
  if (!rateLimit(`checkout:${await clientIp()}`, 10, 60_000)) {
    return { ok: false, error: "Too many attempts. Please wait a minute and try again." };
  }
  const availability = getCheckoutAvailability();
  if (!availability.enabled) return { ok: false, error: "Online payments are not enabled yet, so orders can't be placed." };

  const parsed = cartItemsSchema.safeParse(rawItems);
  if (!parsed.success || parsed.data.length === 0) return { ok: false, error: "Your cart is empty or invalid." };

  const market = await getMarket();
  const quote = quoteCart(parsed.data, market);
  if (!quote.purchasable) return { ok: false, error: "Some items are unavailable. Please review your cart." };

  const products = new Map(getAllProducts().map((p) => [p.id, p]));
  // Sample listings can only go through Stripe *test* mode — never a live charge.
  if (quote.lines.some((l) => products.get(l.productId)?.isDemo) && !availability.testMode) {
    return { ok: false, error: "Sample products can't be purchased." };
  }

  const stripe = getStripe();
  const db = await getDb();
  if (!stripe || !db) return { ok: false, error: "Checkout is temporarily unavailable." };

  const user = await getCurrentUser();
  const reference = newOrderReference();

  const [order] = await db
    .insert(schema.orders)
    .values({
      reference,
      userId: user?.id ?? null,
      email: user?.email ?? null,
      status: "pending_payment",
      country: market.code,
      currency: market.currency,
      subtotal: quote.subtotal.amount,
      shipping: quote.shipping.fee.amount,
      total: quote.total.amount,
    })
    .returning({ id: schema.orders.id });

  await db.insert(schema.orderItems).values(
    quote.lines.map((l) => ({
      orderId: order.id,
      productId: l.productId,
      sku: l.sku,
      name: l.name,
      unitPrice: l.unitPrice.amount,
      quantity: l.quantity,
    })),
  );

  try {
    const currency = market.currency.toLowerCase();
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: order.id,
        customer_email: user?.email,
        line_items: quote.lines.map((l) => ({
          quantity: l.quantity,
          price_data: {
            currency,
            unit_amount: l.unitPrice.amount,
            product_data: { name: l.name, images: [l.image.src], metadata: { productId: l.productId, sku: l.sku } },
          },
        })),
        shipping_address_collection: { allowed_countries: [market.code as never] },
        shipping_options: [
          {
            shipping_rate_data: {
              type: "fixed_amount",
              display_name: quote.shipping.isFree ? "Free standard shipping" : "Standard shipping",
              fixed_amount: { amount: quote.shipping.fee.amount, currency },
              delivery_estimate: {
                minimum: { unit: "business_day", value: quote.shipping.deliveryDays[0] },
                maximum: { unit: "business_day", value: quote.shipping.deliveryDays[1] },
              },
            },
          },
        ],
        metadata: { orderId: order.id, reference, country: market.code },
        payment_intent_data: { metadata: { orderId: order.id, reference } },
        success_url: `${siteConfig.url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteConfig.url}/cart`,
        locale: "auto",
      },
      { idempotencyKey: `checkout-${order.id}` },
    );
    await db.update(schema.orders).set({ stripeSessionId: session.id, updatedAt: new Date() }).where(eq(schema.orders.id, order.id));
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return { ok: true, url: session.url };
  } catch (err) {
    console.error("[checkout] failed to create Stripe session", err);
    await db.update(schema.orders).set({ status: "cancelled", updatedAt: new Date() }).where(eq(schema.orders.id, order.id));
    return { ok: false, error: "We couldn't start the payment. Please try again in a moment." };
  }
}
