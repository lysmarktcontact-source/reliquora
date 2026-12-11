/**
 * Central brand & business configuration.
 *
 * Change the brand name or domain here and it propagates to the whole site:
 * metadata, structured data, product feeds, emails, legal pages and the logo wordmark.
 *
 * Business fields are intentionally left empty until you provide real, verified data.
 * Empty fields are hidden or shown as "to be added" — never invented.
 */
export const siteConfig = {
  name: "Reliquora",
  /** Lowercase wordmark used by the logo. */
  wordmark: "reliquora",
  tagline: "Rare collectibles, carefully sourced",
  description:
    "Reliquora is a European boutique for premium anime resin statues, limited collectibles, and professionally graded Pokémon cards — authenticity first, presentation always.",
  /** Primary domain (without protocol). Register it yourself — nothing is purchased by this project. */
  domain: "reliquora.com",
  /**
   * Canonical site URL. Override per environment with NEXT_PUBLIC_SITE_URL
   * Falls back to Vercel's production / deployment URL, then https://<domain>.
   */
  get url(): string {
    const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    if (fromEnv) return fromEnv;
    if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return `https://${this.domain}`;
  },
  locale: "en",
  /** Languages the storefront architecture supports (UI strings + content maps). */
  locales: ["en", "fr", "de", "es"] as const,

  /**
   * Preview / demo mode. While true, a slim banner explains that products are demo
   * listings and orders cannot be placed unless payments are configured.
   * Set NEXT_PUBLIC_DEMO_MODE=false once real inventory, policies and payments are live.
   */
  demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",

  contact: {
    /** Customer support email shown on the site. Replace with a mailbox you control. */
    email: "haveluncontact@gmail.com",
    /** Leave empty until you have a real support line. */
    phone: "",
    /** Typical response time you can actually meet. */
    responseTime: "within 1–2 business days",
    supportHours: "Monday–Friday, 09:00–17:00 CET",
  },

  /**
   * Legal entity details (required for an EU imprint / Google Merchant Center).
   * DO NOT fill with placeholder data — leave empty until the company is registered.
   */
  business: {
    legalName: "",
    // Address previously supplied by the owner for Merchant Center; update if the legal entity changes.
    streetAddress: "Drottninggatan 20",
    postalCode: "211 49",
    city: "Malmö",
    country: "Sweden",
    registrationNumber: "",
    vatId: "",
    representative: "",
  },

  social: {
    instagram: "",
    pinterest: "",
  },
};

export type SiteConfig = typeof siteConfig;
export type AppLocale = (typeof siteConfig.locales)[number];

export function hasBusinessAddress(): boolean {
  const b = siteConfig.business;
  return Boolean(b.streetAddress && b.city && b.country);
}
