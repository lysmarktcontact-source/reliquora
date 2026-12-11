import type { CurrencyCode } from "@/config/markets";

export type CategorySlug =
  | "anime-resin-statues"
  | "limited-anime-collectibles"
  | "pokemon-graded-cards"
  | "sealed-pokemon"
  | "premium-collector-editions";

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
  /** e.g. "Unsplash" | "Reliquora" */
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

export type ProductCondition = "new" | "like_new" | "excellent" | "graded" | "sealed";

export type ProductStatus = "draft" | "published" | "archived";

export interface GradingInfo {
  /** Only set when a real slab / certificate is verified. Never invent. */
  company?: string;
  grade?: string;
  certificationId?: string;
}

export interface EditionInfo {
  /** Only when documented by the manufacturer or supplier paperwork. */
  size?: number;
  number?: number;
  rarity?: string;
}

export interface Product {
  /** Stable internal id; also used as the Merchant Center `id`. */
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: CategorySlug;
  /** Franchise label when verified (e.g. "Pokémon", "Anime"). */
  franchise: string;
  /** One-line summary for cards and meta descriptions (≤ 160 chars). */
  summary: string;
  /** Long description (plain text paragraphs). */
  description: string[];
  details: { label: string; value: string }[];
  /** Base price in EUR minor units, VAT included where EU VAT applies. */
  priceEur: number;
  /** Optional explicit price points per currency (minor units). */
  priceOverrides?: Partial<Record<CurrencyCode, number>>;
  /** Supplier cost in minor units of `supplierCurrency` — admin / profit calc only. */
  supplierCost?: number;
  supplierCurrency?: CurrencyCode;
  availability: Availability;
  /** Units available — drives availability for real inventory. */
  stock: number;
  images: ProductImage[];
  condition: ProductCondition;
  manufacturer?: string;
  material?: string;
  colour?: string;
  dimensions?: string;
  weight?: string;
  edition?: EditionInfo;
  grading?: GradingInfo;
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
  /** Manufacturer / brand, when it is not the shop's own brand. */
  brand?: string;
  /** Estimated processing days before dispatch (supplier-dependent). */
  processingDays?: [number, number];
  shippingInsuranceAvailable?: boolean;
  /** Development-only sample: never for sale, never in feeds or structured data. */
  localOnly?: boolean;
  status?: ProductStatus;
}
