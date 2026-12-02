"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useFormatMoney, useMarket } from "@/components/market-context";
import type { Money } from "@/lib/pricing";
import { useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/use-hydrated";
import { useWishlist } from "@/stores/wishlist";

interface Card {
  id: string;
  slug: string;
  name: string;
  colour: string;
  material: string;
  image: { src: string; alt: string };
  price: Money;
  available: boolean;
}

export function WishlistClient() {
  const hydrated = useHydrated();
  const ids = useWishlist((s) => s.ids);
  const remove = useWishlist((s) => s.remove);
  const add = useCart((s) => s.add);
  const { country } = useMarket();
  const fmt = useFormatMoney();
  const [cards, setCards] = useState<Card[] | null>(null);
  const [error, setError] = useState(false);
  const key = ids.join(",");

  useEffect(() => {
    if (!hydrated || !key) return;
    const ctrl = new AbortController();
    fetch(`/api/catalog/cards?ids=${encodeURIComponent(key)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { cards: Card[] }) => setCards(d.cards))
      .catch((e) => (e as Error)?.name !== "AbortError" && setError(true));
    return () => ctrl.abort();
  }, [key, hydrated, country]);

  if (!hydrated || (ids.length > 0 && cards === null && !error)) {
    return (
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4" aria-busy="true">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-[4/5] rounded-sm" />)}
      </div>
    );
  }
  if (ids.length === 0) {
    return (
      <div className="mt-10 rounded-sm border border-dashed border-sand-300 px-6 py-20 text-center">
        <Heart className="mx-auto h-9 w-9 text-stone-400" aria-hidden="true" />
        <p className="mt-4 font-display text-2xl">Nothing saved yet</p>
        <p className="mt-2 text-sm text-stone-500">Tap the heart on any product to keep it here.</p>
        <Link href="/shop" className="btn btn-primary mt-6">Explore the shop</Link>
      </div>
    );
  }
  if (error) return <p className="mt-10 text-danger">We couldn&apos;t load your wishlist. Please refresh the page.</p>;

  const visible = (cards ?? []).filter((c) => ids.includes(c.id));
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
      {visible.map((c) => (
        <li key={c.id} className="group relative">
          <Link href={`/products/${c.slug}`} className="block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-sand-100">
              <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            </div>
          </Link>
          <button type="button" onClick={() => remove(c.id)} aria-label={`Remove ${c.name} from wishlist`} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-sand-50/90 hover:bg-sand-50">
            <X className="h-4 w-4" />
          </button>
          <div className="mt-3 flex justify-between gap-3 text-sm">
            <Link href={`/products/${c.slug}`} className="hover:underline">{c.name}</Link>
            <span className="tabular-nums">{fmt(c.price)}</span>
          </div>
          <button type="button" disabled={!c.available} onClick={() => add(c.id)} className="btn btn-secondary mt-3 min-h-10 w-full text-xs">
            {c.available ? "Add to cart" : "Sold out"}
          </button>
        </li>
      ))}
    </ul>
  );
}
