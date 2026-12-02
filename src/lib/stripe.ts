import "server-only";
import Stripe from "stripe";
import { siteConfig } from "@/config/site";
import { isDatabaseConfigured } from "./db";

let client: Stripe | null | undefined;

/** Stripe client, or null when STRIPE_SECRET_KEY isn't set. */
export function getStripe(): Stripe | null {
  if (client !== undefined) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  client = key ? new Stripe(key, { appInfo: { name: `${siteConfig.name} storefront` } }) : null;
  return client;
}

export function isStripeTestMode(): boolean {
  return (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_test_");
}

export type CheckoutAvailability =
  | { enabled: true; testMode: boolean }
  | { enabled: false; reason: "payments_not_configured" | "database_not_configured" | "webhook_not_configured" };

/**
 * Checkout is only enabled when payments, the order database and the payment webhook
 * are all configured — otherwise orders could be charged without being recorded.
 */
export function getCheckoutAvailability(): CheckoutAvailability {
  if (!process.env.STRIPE_SECRET_KEY) return { enabled: false, reason: "payments_not_configured" };
  if (!process.env.STRIPE_WEBHOOK_SECRET) return { enabled: false, reason: "webhook_not_configured" };
  if (!isDatabaseConfigured()) return { enabled: false, reason: "database_not_configured" };
  return { enabled: true, testMode: isStripeTestMode() };
}
