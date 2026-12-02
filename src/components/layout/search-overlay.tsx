"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

const suggestions = ["Linen", "Stoneware", "Candle", "Vase", "Basket"];

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function go(term: string) {
    const t = term.trim();
    if (!t) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(t)}`);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60" aria-label="Search">
        <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Search the shop">
          <button type="button" className="absolute inset-0 animate-fade-in bg-ink-900/30 backdrop-blur-sm" aria-label="Close search" onClick={() => setOpen(false)} />
          <div className="relative animate-fade-in border-b border-sand-200 bg-sand-50 shadow-lg">
            <form
              role="search"
              className="container-page flex items-center gap-4 py-6 md:py-10"
              onSubmit={(e) => {
                e.preventDefault();
                go(q);
              }}
            >
              <Search className="h-6 w-6 text-stone-500" aria-hidden="true" />
              <label htmlFor="site-search" className="sr-only">Search products</label>
              <input
                id="site-search"
                ref={inputRef}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search linen, stoneware, candles…"
                className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-stone-400 md:text-4xl"
                autoComplete="off"
                maxLength={100}
              />
              <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-sand-200" aria-label="Close search">
                <X className="h-5 w-5" />
              </button>
            </form>
            <div className="container-page flex flex-wrap items-center gap-2 pb-6 md:pb-8">
              <span className="eyebrow mr-2">Popular</span>
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => go(s)} className="rounded-full border border-sand-300 px-3.5 py-1.5 text-sm hover:border-ink-900">
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
