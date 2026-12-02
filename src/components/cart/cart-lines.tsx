"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import type { QuoteLine } from "@/lib/cart";
import { useCart } from "@/stores/cart";
import { useFormatMoney } from "../market-context";

export function CartLines({ lines, compact = false, onNavigate }: { lines: QuoteLine[]; compact?: boolean; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const fmt = useFormatMoney();

  return (
    <ul className="divide-y divide-sand-200">
      {lines.map((l) => (
        <li key={l.productId} className="flex gap-4 py-5">
          <Link href={`/products/${l.slug}`} onClick={onNavigate} className={`relative shrink-0 overflow-hidden rounded-sm bg-sand-100 ${compact ? "h-24 w-20" : "h-32 w-26 md:h-36 md:w-28"}`}>
            <Image src={l.image.src} alt={l.image.alt} fill sizes="120px" className="object-cover" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/products/${l.slug}`} onClick={onNavigate} className="text-sm font-medium hover:underline">{l.name}</Link>
                <p className="mt-0.5 text-xs text-stone-500">{fmt(l.unitPrice)}</p>
              </div>
              <p className="text-sm tabular-nums">{fmt(l.lineTotal)}</p>
            </div>
            {!l.available && <p className="mt-2 text-xs font-medium text-danger">Sold out — please remove this item to continue.</p>}
            {l.available && l.quantity >= l.maxQuantity && <p className="mt-2 text-xs text-stone-500">Maximum available quantity reached.</p>}
            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="inline-flex items-center rounded-full border border-sand-300" role="group" aria-label={`Quantity for ${l.name}`}>
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full hover:bg-sand-200 disabled:opacity-40" onClick={() => setQuantity(l.productId, l.quantity - 1)} aria-label="Decrease quantity" disabled={l.quantity <= 1}>
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{l.quantity}</span>
                <button type="button" className="grid h-8 w-8 place-items-center rounded-full hover:bg-sand-200 disabled:opacity-40" onClick={() => setQuantity(l.productId, l.quantity + 1)} aria-label="Increase quantity" disabled={!l.available || l.quantity >= l.maxQuantity}>
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button type="button" onClick={() => remove(l.productId)} className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-ink-900">
                <X className="h-3.5 w-3.5" aria-hidden="true" /> Remove
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FreeShippingProgress({ subtotal, freeFrom }: { subtotal: number; freeFrom: { amount: number; currency: string } | null }) {
  const fmt = useFormatMoney();
  if (!freeFrom) return null;
  const pct = Math.min(100, Math.round((subtotal / freeFrom.amount) * 100));
  const remaining = freeFrom.amount - subtotal;
  return (
    <div>
      <p className="text-xs text-ink-800">
        {remaining > 0 ? (
          <>You&apos;re <strong className="font-medium">{fmt({ amount: remaining, currency: freeFrom.currency as never })}</strong> away from free shipping.</>
        ) : (
          <>Your order ships free.</>
        )}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-sand-200" aria-hidden="true">
        <div className="h-full rounded-full bg-sea-600 transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
