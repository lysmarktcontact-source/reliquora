"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe, X } from "lucide-react";
import { sortedCountries } from "@/config/markets";
import { setCountry } from "@/app/actions/market";
import { useMarket } from "../market-context";

export function MarketSwitcher({ variant = "header" }: { variant?: "header" | "footer" }) {
  const market = useMarket();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  function choose(code: string) {
    start(async () => {
      await setCountry(code);
      // Drop a ?country= override from the URL so the new choice sticks.
      const url = new URL(window.location.href);
      if (url.searchParams.has("country")) {
        url.searchParams.delete("country");
        router.replace(url.pathname + url.search);
      }
      router.refresh();
      setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "header"
            ? "inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-medium tracking-wide hover:bg-sand-200/60"
            : "inline-flex items-center gap-2 rounded-full border border-sand-300 px-4 py-2 text-sm hover:border-ink-900"
        }
        aria-label={`Shipping to ${market.countryName}, prices in ${market.currency}. Change country`}
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span>{variant === "footer" ? `${market.countryName} · ${market.currency}` : `${market.country} · ${market.currency}`}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialogRef.current && setOpen(false)}
        className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-lg bg-sand-50 p-0 text-ink-900 shadow-2xl backdrop:bg-ink-900/40 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between border-b border-sand-200 px-6 py-5">
          <div>
            <h2 id={titleId} className="text-xl">Shipping country</h2>
            <p className="mt-1 text-sm text-stone-500">Prices, currency, taxes and delivery options follow your country.</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand-200" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="grid max-h-[60vh] grid-cols-1 gap-px overflow-y-auto p-3 sm:grid-cols-2" aria-busy={pending}>
          {sortedCountries.map((c) => {
            const active = c.code === market.country;
            return (
              <li key={c.code}>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => choose(c.code)}
                  aria-current={active ? "true" : undefined}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm transition hover:bg-sand-200/70 ${active ? "bg-sand-200/70 font-medium" : ""}`}
                >
                  <span>{c.name}</span>
                  <span className="flex items-center gap-2 text-xs text-stone-500">
                    {c.currency}
                    {active && <Check className="h-4 w-4 text-ink-900" aria-hidden="true" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
