"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { CartLines, FreeShippingProgress } from "@/components/cart/cart-lines";
import { useCartQuote } from "@/components/cart/use-cart-quote";
import { useFormatMoney, useMarket } from "@/components/market-context";

export function CartPageClient() {
  const { status, quote, items, hydrated } = useCartQuote();
  const fmt = useFormatMoney();
  const market = useMarket();

  if (!hydrated || (status === "loading" && !quote && items.length > 0)) {
    return (
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_24rem]" aria-busy="true">
        <div className="space-y-6">{[0, 1].map((i) => <div key={i} className="skeleton h-32 rounded-sm" />)}</div>
        <div className="skeleton h-64 rounded-sm" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-sm border border-dashed border-sand-300 px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
        <p className="mt-4 font-display text-2xl">Your cart is empty</p>
        <p className="mt-2 text-sm text-stone-500">Find something you&apos;ll use every day.</p>
        <Link href="/shop" className="btn btn-primary mt-6">Start shopping</Link>
      </div>
    );
  }

  if (status === "error" && !quote) {
    return <p className="mt-10 text-danger">We couldn&apos;t load your cart. Please refresh the page.</p>;
  }
  if (!quote) return null;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <div className="border-t border-sand-200">
        <CartLines lines={quote.lines} />
      </div>
      <aside aria-label="Order summary" className="h-fit rounded-sm bg-sand-100 p-6 lg:sticky lg:top-24">
        <h2 className="text-2xl">Summary</h2>
        <div className="mt-5"><FreeShippingProgress subtotal={quote.subtotal.amount} freeFrom={quote.shipping.freeFrom} /></div>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{fmt(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping to {market.countryName}</dt><dd className="tabular-nums">{quote.shipping.isFree ? "Free" : fmt(quote.shipping.fee)}</dd></div>
          <div className="flex justify-between border-t border-sand-300 pt-3 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{fmt(quote.total)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-stone-500">
          {market.tax === "eu-vat-included" ? "Prices include VAT." : "Import duties and taxes may be charged on delivery."}
        </p>
        <Link href="/checkout" className={`btn btn-primary mt-6 w-full ${!quote.purchasable ? "pointer-events-none opacity-45" : ""}`} aria-disabled={!quote.purchasable}>
          Continue to checkout
        </Link>
        {!quote.purchasable && <p className="mt-3 text-xs text-danger">Please remove sold-out items to continue.</p>}
        <Link href="/shop" className="mt-4 block text-center text-sm underline underline-offset-2">Continue shopping</Link>
      </aside>
    </div>
  );
}
