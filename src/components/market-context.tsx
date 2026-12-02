"use client";

import { createContext, useContext } from "react";
import type { CurrencyCode } from "@/config/markets";
import { formatMoney, type Money } from "@/lib/pricing";

export interface MarketValue {
  country: string;
  countryName: string;
  currency: CurrencyCode;
  locale: string;
  tax: "eu-vat-included" | "import-duties-may-apply";
}

const MarketContext = createContext<MarketValue | null>(null);

export function MarketProvider({ value, children }: { value: MarketValue; children: React.ReactNode }) {
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket(): MarketValue {
  const v = useContext(MarketContext);
  if (!v) throw new Error("useMarket must be used inside MarketProvider");
  return v;
}

export function useFormatMoney() {
  const { locale } = useMarket();
  return (m: Money) => formatMoney(m, locale);
}
