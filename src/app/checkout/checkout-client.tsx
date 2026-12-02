"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, Lock } from "lucide-react";
import { useCartQuote } from "@/components/cart/use-cart-quote";
import { useFormatMoney, useMarket } from "@/components/market-context";
import { MarketSwitcher } from "@/components/layout/market-switcher";
import { trackEvent } from "@/components/consent/analytics";
import type { CheckoutAvailability } from "@/lib/stripe";
import { startCheckout } from "./actions";

const reasons: Record<string, string> = {
  payments_not_configured: "Online payments haven't been connected yet.",
  webhook_not_configured: "The payment confirmation webhook hasn't been configured yet.",
  database_not_configured: "The order database hasn't been configured yet.",
};

export function CheckoutClient({ availability, signedInAs }: { availability: CheckoutAvailability; signedInAs: string | null }) {
  const { quote, items, hydrated, status } = useCartQuote();
  const fmt = useFormatMoney();
  const market = useMarket();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!hydrated || (status === "loading" && !quote && items.length > 0)) {
    return <div className="skeleton mt-10 h-80 rounded-sm" aria-busy="true" />;
  }
  if (items.length === 0 || !quote) {
    return (
      <div className="mt-10 rounded-sm border border-dashed border-sand-300 px-6 py-16 text-center">
        <p className="font-display text-2xl">Your cart is empty</p>
        <Link href="/shop" className="btn btn-primary mt-6">Browse the shop</Link>
      </div>
    );
  }

  const pay = () => {
    setError(null);
    start(async () => {
      trackEvent("begin_checkout", { currency: quote.currency, value: quote.total.amount / 100 });
      const res = await startCheckout(items);
      if (res.ok) window.location.assign(res.url);
      else setError(res.error);
    });
  };

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <div className="space-y-8">
        {!availability.enabled && (
          <div role="status" className="flex gap-3 rounded-sm border border-clay-400/50 bg-clay-400/10 p-5 text-sm">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-clay-500" aria-hidden="true" />
            <div>
              <p className="font-medium">Ordering isn&apos;t open yet</p>
              <p className="mt-1 text-ink-800">
                {reasons[availability.reason]} No payment will be taken and no order will be created. You can still browse and build your cart.
              </p>
            </div>
          </div>
        )}
        {availability.enabled && availability.testMode && (
          <div role="status" className="rounded-sm border border-sea-500/40 bg-sea-500/10 p-4 text-sm">
            <strong className="font-medium">Stripe test mode.</strong> Use a Stripe test card (e.g. 4242 4242 4242 4242). No real money is charged.
          </div>
        )}

        <section aria-labelledby="ship-title" className="rounded-sm border border-sand-200 p-6">
          <h2 id="ship-title" className="text-xl">Shipping country</h2>
          <p className="mt-2 text-sm text-stone-600">
            Your order will be shipped to <strong className="font-medium">{market.countryName}</strong> and charged in {market.currency}. To ship elsewhere, change your country first — prices and delivery options update automatically.
          </p>
          <div className="mt-4"><MarketSwitcher variant="footer" /></div>
        </section>

        <section aria-labelledby="pay-title" className="rounded-sm border border-sand-200 p-6">
          <h2 id="pay-title" className="text-xl">Address &amp; payment</h2>
          <p className="mt-2 text-sm text-stone-600">
            You&apos;ll enter your delivery address and pay on Stripe&apos;s secure checkout page. We never see or store your card details.
            {signedInAs ? <> The order will be linked to <strong className="font-medium">{signedInAs}</strong>.</> : <> <Link href="/account/login?next=/checkout" className="underline underline-offset-2">Sign in</Link> to see the order in your account later, or continue as a guest.</>}
          </p>
          <button type="button" onClick={pay} disabled={!availability.enabled || pending || !quote.purchasable} className="btn btn-primary mt-6 w-full sm:w-auto">
            <Lock className="h-4 w-4" aria-hidden="true" />
            {pending ? "Redirecting to secure payment…" : `Pay ${fmt(quote.total)}`}
          </button>
          {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
          <p className="mt-4 text-xs text-stone-500">
            By placing an order you agree to our <Link href="/terms" className="underline">Terms</Link> and acknowledge our <Link href="/privacy" className="underline">Privacy Policy</Link>. You have a 14-day right of withdrawal — see <Link href="/returns" className="underline">Returns</Link>.
          </p>
        </section>
      </div>

      <aside aria-label="Order summary" className="h-fit rounded-sm bg-sand-100 p-6">
        <h2 className="text-xl">Order summary</h2>
        <ul className="mt-4 divide-y divide-sand-300 text-sm">
          {quote.lines.map((l) => (
            <li key={l.productId} className="flex justify-between gap-4 py-3">
              <span>{l.name} <span className="text-stone-500">× {l.quantity}</span></span>
              <span className="tabular-nums">{fmt(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-sand-300 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{fmt(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums">{quote.shipping.isFree ? "Free" : fmt(quote.shipping.fee)}</dd></div>
          <div className="flex justify-between pt-2 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{fmt(quote.total)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-stone-500">{market.tax === "eu-vat-included" ? "Includes VAT." : "Import duties and taxes may be charged on delivery."}</p>
      </aside>
    </div>
  );
}
