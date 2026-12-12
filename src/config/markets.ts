/**
 * Markets, currencies & pricing strategy.
 *
 * Strategy: every product has a base price in EUR (minor units). Prices in other
 * currencies come from a *price book* — the EUR price converted with the fixed reference
 * rates below and then rounded to a market-appropriate price point.
 * Any product can override a currency explicitly (see `priceOverrides` on a product).
 *
 * Rates are deliberately fixed (not live) so that the price a customer sees, the price
 * charged at checkout and the price in the Google Merchant Center feed always match.
 * Review them periodically (`npm run fx:check` compares them with today's ECB rates).
 */

export type CurrencyCode =
  | "EUR"
  | "GBP"
  | "CHF"
  | "SEK"
  | "NOK"
  | "DKK"
  | "PLN"
  | "CZK"
  | "HUF"
  | "RON";

export type RoundingRule =
  /** Round up to a whole unit: 23.39 → 24.00 */
  | "whole"
  /** Round up to the next 10, minus 1: 313 → 319 */
  | "tens-minus-one"
  /** Round up to the next 100, minus 10: 10 319 → 10 390 */
  | "hundreds-minus-ten";

export interface CurrencyConfig {
  code: CurrencyCode;
  /** Units of this currency per 1 EUR. */
  rateFromEur: number;
  rounding: RoundingRule;
}

/** ECB euro foreign exchange reference rates, published 2026-12-01. */
export const FX_RATES_AS_OF = "2026-12-01";

export const currencies: Record<CurrencyCode, CurrencyConfig> = {
  EUR: { code: "EUR", rateFromEur: 1, rounding: "whole" },
  GBP: { code: "GBP", rateFromEur: 0.83543, rounding: "whole" },
  CHF: { code: "CHF", rateFromEur: 0.9193, rounding: "whole" },
  SEK: { code: "SEK", rateFromEur: 11.196, rounding: "tens-minus-one" },
  NOK: { code: "NOK", rateFromEur: 10.6863, rounding: "tens-minus-one" },
  DKK: { code: "DKK", rateFromEur: 7.4737, rounding: "tens-minus-one" },
  PLN: { code: "PLN", rateFromEur: 4.4425, rounding: "tens-minus-one" },
  CZK: { code: "CZK", rateFromEur: 24.357, rounding: "tens-minus-one" },
  HUF: { code: "HUF", rateFromEur: 368.55, rounding: "hundreds-minus-ten" },
  RON: { code: "RON", rateFromEur: 5.343, rounding: "tens-minus-one" },
};

export type TaxRegime =
  /** EU: prices shown include VAT (single VAT-inclusive price, VAT handled via OSS). */
  | "eu-vat-included"
  /** Outside the EU: import VAT / duties may be charged on delivery. */
  | "import-duties-may-apply";

export interface Country {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  currency: CurrencyCode;
  locale: string; // used for number/currency formatting
  tax: TaxRegime;
  /** Shipping zone id (see `shippingZones`). */
  zone: ShippingZoneId;
}

export type ShippingZoneId = "eu-core" | "eu-outer" | "non-eu";

const eu = (
  code: string,
  name: string,
  locale: string,
  zone: ShippingZoneId = "eu-core",
  currency: CurrencyCode = "EUR",
): Country => ({ code, name, currency, locale, tax: "eu-vat-included", zone });

/**
 * Initial launch markets for Reliquora.
 * Keep identical to the countries configured in Merchant Center when you go live.
 */
export const ACTIVE_COUNTRIES = ["DE", "FR", "GB", "ES", "IT", "NL", "NO"];

const allCountries: Country[] = [
  eu("AT", "Austria", "de-AT"),
  eu("BE", "Belgium", "nl-BE"),
  eu("BG", "Bulgaria", "bg-BG", "eu-outer"),
  eu("HR", "Croatia", "hr-HR", "eu-outer"),
  eu("CY", "Cyprus", "el-CY", "eu-outer"),
  eu("CZ", "Czechia", "cs-CZ", "eu-core", "CZK"),
  eu("DK", "Denmark", "da-DK", "eu-core", "DKK"),
  eu("EE", "Estonia", "et-EE", "eu-outer"),
  eu("FI", "Finland", "fi-FI", "eu-outer"),
  eu("FR", "France", "fr-FR"),
  eu("DE", "Germany", "de-DE"),
  eu("GR", "Greece", "el-GR", "eu-outer"),
  eu("HU", "Hungary", "hu-HU", "eu-core", "HUF"),
  eu("IE", "Ireland", "en-IE"),
  eu("IT", "Italy", "it-IT"),
  eu("LV", "Latvia", "lv-LV", "eu-outer"),
  eu("LT", "Lithuania", "lt-LT", "eu-outer"),
  eu("LU", "Luxembourg", "fr-LU"),
  eu("MT", "Malta", "en-MT", "eu-outer"),
  eu("NL", "Netherlands", "nl-NL"),
  eu("PL", "Poland", "pl-PL", "eu-core", "PLN"),
  eu("PT", "Portugal", "pt-PT", "eu-outer"),
  eu("RO", "Romania", "ro-RO", "eu-outer", "RON"),
  eu("SK", "Slovakia", "sk-SK"),
  eu("SI", "Slovenia", "sl-SI"),
  eu("ES", "Spain", "es-ES"),
  eu("SE", "Sweden", "sv-SE", "eu-core", "SEK"),
  { code: "GB", name: "United Kingdom", currency: "GBP", locale: "en-GB", tax: "import-duties-may-apply", zone: "non-eu" },
  { code: "CH", name: "Switzerland", currency: "CHF", locale: "de-CH", tax: "import-duties-may-apply", zone: "non-eu" },
  { code: "NO", name: "Norway", currency: "NOK", locale: "nb-NO", tax: "import-duties-may-apply", zone: "non-eu" },
];

export const countries: Country[] = allCountries.filter((c) => ACTIVE_COUNTRIES.includes(c.code));

/** "Germany" for one country, "6 countries across Europe" for several. */
export const DESTINATIONS = countries.length === 1 ? countries[0].name : `${countries.length} countries across Europe`;

/** Used when the visitor's country can't be detected or isn't served. */
export const DEFAULT_COUNTRY = "DE";

export const COUNTRY_COOKIE = "hv_country";

export interface ShippingZone {
  id: ShippingZoneId;
  label: string;
  /** Standard shipping fee in EUR minor units (converted with the price book). */
  standardFeeEur: number;
  /** Orders at or above this EUR-equivalent subtotal ship free. `null` disables free shipping. */
  freeFromEur: number | null;
  /** Business-day delivery estimate after dispatch. */
  deliveryDays: [number, number];
}

/**
 * PLACEHOLDER shipping rates — replace with the rates from your carrier contract
 * before going live. They are used consistently on the site, at checkout and in the feed.
 * High-ticket collectibles typically use insured tracked shipping.
 */
export const shippingZones: Record<ShippingZoneId, ShippingZone> = {
  "eu-core": { id: "eu-core", label: "Central & Western Europe", standardFeeEur: 1895, freeFromEur: 75000, deliveryDays: [3, 7] },
  "eu-outer": { id: "eu-outer", label: "Rest of the EU", standardFeeEur: 2495, freeFromEur: 85000, deliveryDays: [4, 9] },
  "non-eu": { id: "non-eu", label: "United Kingdom & non-EU", standardFeeEur: 3495, freeFromEur: 100000, deliveryDays: [1, 3] },
};

/** Business days between order and dispatch — keep aligned with Merchant Center handling time. */
export const HANDLING_DAYS: [number, number] = [1, 2];

/** Order cut-off for same-day handling clock (Oslo / Merchant Center). */
export const ORDER_CUTOFF = { hour: 14, timeZone: "Europe/Oslo" } as const;

/** Days of the voluntary return window (the statutory EU withdrawal period is 14 days). */
export const RETURN_WINDOW_DAYS = 14;

const byCode = new Map(countries.map((c) => [c.code, c]));

export function getCountry(code: string | null | undefined): Country | undefined {
  if (!code) return undefined;
  return byCode.get(code.toUpperCase());
}

export function resolveCountry(code: string | null | undefined): Country {
  return getCountry(code) ?? byCode.get(DEFAULT_COUNTRY)!;
}

export const sortedCountries = [...countries].sort((a, b) => a.name.localeCompare(b.name));
