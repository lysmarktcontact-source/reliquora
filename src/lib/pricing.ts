import {
  currencies,
  shippingZones,
  type Country,
  type CurrencyCode,
  type RoundingRule,
} from "@/config/markets";

/** A monetary amount in minor units (cents, øre, öre…). */
export interface Money {
  amount: number;
  currency: CurrencyCode;
}

function roundUp(value: number, rule: RoundingRule): number {
  // Work in major units; small epsilon avoids 24.000000001 → 25.
  const v = value - 1e-9;
  switch (rule) {
    case "whole":
      return Math.ceil(v);
    case "tens-minus-one":
      return Math.max(9, Math.ceil(v / 10) * 10 - 1);
    case "hundreds-minus-ten":
      return Math.max(90, Math.ceil(v / 100) * 100 - 10);
  }
}

/**
 * Convert a EUR base price (minor units) into a market price point.
 * EUR prices are returned unchanged.
 */
export function convertFromEur(eurMinor: number, currency: CurrencyCode): number {
  if (currency === "EUR") return eurMinor;
  const cfg = currencies[currency];
  const major = (eurMinor / 100) * cfg.rateFromEur;
  return roundUp(major, cfg.rounding) * 100;
}

export interface PricedItem {
  priceEur: number;
  priceOverrides?: Partial<Record<CurrencyCode, number>>;
}

export function priceFor(item: PricedItem, currency: CurrencyCode): Money {
  const override = item.priceOverrides?.[currency];
  return { amount: override ?? convertFromEur(item.priceEur, currency), currency };
}

export function formatMoney(money: Money, locale: string): string {
  const whole = money.amount % 100 === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: money.currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(money.amount / 100);
}

/** "28.00 EUR" — the format Google Merchant Center expects. */
export function feedPrice(money: Money): string {
  return `${(money.amount / 100).toFixed(2)} ${money.currency}`;
}

export interface ShippingQuote {
  fee: Money;
  freeFrom: Money | null;
  isFree: boolean;
  deliveryDays: [number, number];
}

export function shippingFor(country: Country, subtotal: number): ShippingQuote {
  const zone = shippingZones[country.zone];
  const freeFrom =
    zone.freeFromEur === null ? null : { amount: convertFromEur(zone.freeFromEur, country.currency), currency: country.currency };
  const isFree = freeFrom !== null && subtotal >= freeFrom.amount;
  return {
    fee: { amount: isFree ? 0 : convertFromEur(zone.standardFeeEur, country.currency), currency: country.currency },
    freeFrom,
    isFree,
    deliveryDays: zone.deliveryDays,
  };
}
