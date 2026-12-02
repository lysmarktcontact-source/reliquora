"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/stores/cart";
import { trackEvent } from "../consent/analytics";

export function AddToCart({
  productId,
  name,
  available,
  maxQuantity,
  price,
  currency,
}: {
  productId: string;
  name: string;
  available: boolean;
  maxQuantity: number;
  price: number;
  currency: string;
}) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);

  if (!available) {
    return (
      <div className="space-y-3">
        <button type="button" disabled className="btn btn-primary w-full">Sold out</button>
        <p className="text-sm text-stone-500">This piece is currently unavailable. <a href="/contact?topic=product" className="underline underline-offset-2">Ask us about restocks</a>.</p>
      </div>
    );
  }

  const max = Math.max(1, Math.min(10, maxQuantity));
  return (
    <div className="flex gap-3">
      <div className="inline-flex shrink-0 items-center rounded-full border border-sand-300" role="group" aria-label="Quantity">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="grid h-12 w-11 place-items-center rounded-full hover:bg-sand-200 disabled:opacity-40" aria-label="Decrease quantity">
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-6 text-center tabular-nums" aria-live="polite">{qty}</span>
        <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} className="grid h-12 w-11 place-items-center rounded-full hover:bg-sand-200 disabled:opacity-40" aria-label="Increase quantity">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        className="btn btn-primary flex-1"
        onClick={() => {
          add(productId, qty);
          trackEvent("add_to_cart", { currency, value: (price * qty) / 100, items: [{ item_id: productId, item_name: name, quantity: qty, price: price / 100 }] });
          setQty(1);
        }}
      >
        Add to cart
      </button>
    </div>
  );
}
