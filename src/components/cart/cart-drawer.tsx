"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useCart } from "@/stores/cart";
import { useFormatMoney } from "../market-context";
import { CartLines, FreeShippingProgress } from "./cart-lines";
import { useCartQuote } from "./use-cart-quote";

export function CartDrawer() {
  const open = useCart((s) => s.drawerOpen);
  const close = useCart((s) => s.closeDrawer);
  const { status, quote, items, hydrated } = useCartQuote(open);
  const fmt = useFormatMoney();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, close]);

  if (!open) return null;
  const empty = hydrated && items.length === 0;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button type="button" aria-label="Close cart" className="absolute inset-0 animate-fade-in bg-ink-900/35 backdrop-blur-[2px]" onClick={close} />
      <div ref={panelRef} tabIndex={-1} className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col bg-sand-50 shadow-2xl outline-none">
        <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
          <h2 id="cart-title" className="text-xl">Your cart</h2>
          <button type="button" onClick={close} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand-200" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {empty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="h-10 w-10 text-stone-400" aria-hidden="true" />
            <p className="mt-4 font-display text-xl">Your cart is empty</p>
            <p className="mt-2 text-sm text-stone-500">Take a look around — there&apos;s plenty to discover.</p>
            <Link href="/shop" onClick={close} className="btn btn-primary mt-6">Shop all</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6" aria-busy={status === "loading"}>
              {quote ? (
                <CartLines lines={quote.lines} compact onNavigate={close} />
              ) : status === "error" ? (
                <p className="py-10 text-sm text-danger">We couldn&apos;t load your cart. Please try again.</p>
              ) : (
                <div className="space-y-5 py-5">
                  {items.map((i) => (
                    <div key={i.productId} className="flex gap-4">
                      <div className="skeleton h-24 w-20 rounded-sm" />
                      <div className="flex-1 space-y-2 pt-1">
                        <div className="skeleton h-3 w-3/4 rounded" />
                        <div className="skeleton h-3 w-1/3 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {quote && (
              <div className="space-y-4 border-t border-sand-200 px-6 py-5">
                <FreeShippingProgress subtotal={quote.subtotal.amount} freeFrom={quote.shipping.freeFrom} />
                <div className="flex items-center justify-between text-sm">
                  <span>Subtotal</span>
                  <span className="font-medium tabular-nums">{fmt(quote.subtotal)}</span>
                </div>
                <p className="text-xs text-stone-500">Shipping is calculated at checkout.</p>
                <div className="grid gap-2">
                  <Link href="/checkout" onClick={close} className={`btn btn-primary w-full ${!quote.purchasable ? "pointer-events-none opacity-45" : ""}`} aria-disabled={!quote.purchasable}>
                    Checkout
                  </Link>
                  <Link href="/cart" onClick={close} className="btn btn-secondary w-full">View cart</Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
