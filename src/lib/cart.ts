import "server-only";
import { z } from "zod";
import type { Country } from "@/config/markets";
import type { Product } from "@/data/types";
import { getProductsByIds, isPurchasable } from "./catalog";
import { priceFor, shippingFor, type Money, type ShippingQuote } from "./pricing";

export const MAX_QTY_PER_LINE = 10;
export const MAX_LINES = 30;

export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
    }),
  )
  .max(MAX_LINES);

export type CartItemInput = z.infer<typeof cartItemsSchema>[number];

export interface QuoteLine {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  image: { src: string; alt: string };
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
  available: boolean;
  maxQuantity: number;
}

export interface CartQuote {
  country: string;
  currency: string;
  locale: string;
  lines: QuoteLine[];
  /** Product ids that no longer exist and were dropped. */
  removed: string[];
  subtotal: Money;
  shipping: ShippingQuote;
  total: Money;
  /** True when every line is purchasable in the requested quantity. */
  purchasable: boolean;
}

/**
 * Authoritative server-side pricing for a cart. The browser only ever sends
 * product ids and quantities; prices are always recalculated here.
 */
export function quoteCart(items: CartItemInput[], country: Country): CartQuote {
  const merged = new Map<string, number>();
  for (const it of items) merged.set(it.productId, Math.min(MAX_QTY_PER_LINE, (merged.get(it.productId) ?? 0) + it.quantity));

  const products = new Map<string, Product>(getProductsByIds([...merged.keys()]).map((p) => [p.id, p]));
  const lines: QuoteLine[] = [];
  const removed: string[] = [];
  let subtotal = 0;
  let purchasable = true;

  for (const [productId, qty] of merged) {
    const p = products.get(productId);
    if (!p) {
      removed.push(productId);
      continue;
    }
    const available = isPurchasable(p);
    const maxQuantity = Math.min(MAX_QTY_PER_LINE, Math.max(0, p.stock));
    const quantity = Math.max(1, Math.min(qty, maxQuantity || 1));
    const unit = priceFor(p, country.currency);
    const line = { amount: unit.amount * quantity, currency: country.currency };
    if (!available || qty > maxQuantity) purchasable = false;
    if (available) subtotal += line.amount;
    lines.push({
      productId,
      slug: p.slug,
      sku: p.sku,
      name: p.name,
      image: { src: p.images[0].src, alt: p.images[0].alt },
      quantity,
      unitPrice: unit,
      lineTotal: line,
      available,
      maxQuantity,
    });
  }

  const shipping = shippingFor(country, subtotal);
  return {
    country: country.code,
    currency: country.currency,
    locale: country.locale,
    lines,
    removed,
    subtotal: { amount: subtotal, currency: country.currency },
    shipping,
    total: { amount: subtotal + (lines.length ? shipping.fee.amount : 0), currency: country.currency },
    purchasable: purchasable && lines.length > 0,
  };
}
