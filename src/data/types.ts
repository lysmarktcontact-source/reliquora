import type { CurrencyCode } from "@/config/markets";

export type CategorySlug = "tableware" | "textiles" | "candles-light" | "decor" | "appliances";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  image: ProductImage;
}

export interface ImageCredit {
  /** Photographer display name or handle. */
  name: string;
  /** Link to the photographer's profile / the licence source. */
  url: string;
  /** e.g. "Unsplash" */
  source: string;
}

export interface ProductImage {
  /** Absolute URL (remote) or path under /public. Keep configurable per product. */
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: ImageCredit;
}

export type Availability = "in_stock" | "out_of_stock" | "preorder";

export interface Product {
  /** Stable internal id; also used as the Merchant Center `id`. */
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: CategorySlug;
  /** One-line summary for cards and meta descriptions (≤ 160 chars). */
  summary: string;
  /** Long description (plain text paragraphs). */
  description: string[];
  details: { label: string; value: string }[];
  care?: string[];
  /** Base price in EUR minor units, VAT included. */
  priceEur: number;
  /** Optional explicit price points per currency (minor units). */
  priceOverrides?: Partial<Record<CurrencyCode, number>>;
  availability: Availability;
  /** Units available — drives availability for real inventory. */
  stock: number;
  images: ProductImage[];
  material: string;
  colour: string;
  /** Leave undefined unless you have the real barcode. Never invent GTINs. */
  gtin?: string;
  /** Only set if a real manufacturer part number exists. */
  mpn?: string;
  /** Google product taxonomy path — verify against Google's taxonomy before going live. */
  googleProductCategory?: string;
  featured?: boolean;
  isNew?: boolean;
  /** True for sample listings. Demo products are labelled on the site and excluded from feeds by default. */
  isDemo: boolean;
  /** Manufacturer, when it is not the shop's own brand. */
  brand?: string;
  /** Development-only sample: never for sale, never in feeds or structured data. */
  localOnly?: boolean;
}
