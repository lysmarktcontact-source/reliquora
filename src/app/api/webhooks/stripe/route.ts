import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe webhook — the single source of truth for payment status.
 * Configure in the Stripe dashboard (or `stripe listen`) with events:
 *   checkout.session.completed, checkout.session.async_payment_succeeded,
 *   checkout.session.async_payment_failed, checkout.session.expired, charge.refunded
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "Not configured" }, { status: 501 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const setStatus = async (session: Stripe.Checkout.Session, status: "paid" | "cancelled") => {
    const orderId = session.metadata?.orderId ?? session.client_reference_id;
    if (!orderId) return;
    const shipping = session.collected_information?.shipping_details;
    await db
      .update(schema.orders)
      .set({
        status,
        updatedAt: new Date(),
        ...(status === "paid"
          ? {
              email: session.customer_details?.email ?? undefined,
              stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
              shippingAddress: shipping
                ? {
                    name: shipping.name,
                    line1: shipping.address.line1,
                    line2: shipping.address.line2,
                    postalCode: shipping.address.postal_code,
                    city: shipping.address.city,
                    state: shipping.address.state,
                    country: shipping.address.country,
                  }
                : undefined,
            }
          : {}),
      })
      .where(eq(schema.orders.id, orderId));
  };

  switch (event.type) {
    case "checkout.session.completed":
      if (event.data.object.payment_status === "paid") await setStatus(event.data.object, "paid");
      break;
    case "checkout.session.async_payment_succeeded":
      await setStatus(event.data.object, "paid");
      break;
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired":
      await setStatus(event.data.object, "cancelled");
      break;
    case "charge.refunded": {
      const charge = event.data.object;
      const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
      if (pi && charge.refunded) {
        await db.update(schema.orders).set({ status: "refunded", updatedAt: new Date() }).where(eq(schema.orders.stripePaymentIntentId, pi));
      }
      break;
    }
  }
  return NextResponse.json({ received: true });
}
