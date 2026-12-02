"use client";

import { useEffect, useState } from "react";
import type { CartQuote } from "@/lib/cart";
import { useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/use-hydrated";
import { useMarket } from "../market-context";

interface Result {
  key: string;
  quote?: CartQuote;
  error?: boolean;
}

/** Fetches an authoritative, server-priced quote for the current cart. */
export function useCartQuote(enabled = true) {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const { country } = useMarket();
  const [result, setResult] = useState<Result>({ key: "" });
  const [lastQuote, setLastQuote] = useState<CartQuote | undefined>();
  const key = JSON.stringify(items) + country;

  useEffect(() => {
    if (!hydrated || !enabled) return;
    const ctrl = new AbortController();
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items }),
      signal: ctrl.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const quote = (await r.json()) as CartQuote;
        setResult({ key, quote });
        setLastQuote(quote);
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setResult({ key, error: true });
      });
    return () => ctrl.abort();
    // `key` captures `items` and `country`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hydrated, enabled]);

  const current = result.key === key;
  const status: "loading" | "ready" | "error" = !current ? "loading" : result.error ? "error" : "ready";
  return { status, quote: current && result.quote ? result.quote : lastQuote, hydrated, items };
}
