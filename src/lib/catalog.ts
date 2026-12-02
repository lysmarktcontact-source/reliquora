/**
 * Catalogue access layer. Pages never import product data directly — they go
 * through these functions, so you can swap the static demo catalogue for a
 * database, headless CMS or PIM without touching the UI.
 */
import "server-only";
import { categories as baseCategories, demoProducts } from "@/data/demo-products";
import type { Category, CategorySlug, Product } from "@/data/types";
import type { CurrencyCode } from "@/config/markets";
import { loadLocalSamples } from "./local-samples";
import { priceFor } from "./pricing";
import { isPurchasableProduct } from "./product-utils";

const localSamples = loadLocalSamples();
const categories: Category[] = [...baseCategories, ...localSamples.categories];
const products: Product[] = [...demoProducts, ...localSamples.products];

export function getCategories(): Category[] {
  return categories;
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByIds(ids: string[]): Product[] {
  const set = new Set(ids);
  return products.filter((p) => set.has(p.id));
}

export function getFeaturedProducts(limit = 8): Product[] {
  return products.filter((p) => p.featured).slice(0, limit);
}

export function getNewProducts(limit = 4): Product[] {
  return products.filter((p) => p.isNew).slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const same = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category && p.id !== product.id);
  return [...same, ...others].slice(0, limit);
}

export function isPurchasable(p: Product): boolean {
  return isPurchasableProduct(p);
}

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "New in" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

export interface ProductQuery {
  category?: CategorySlug;
  q?: string;
  materials?: string[];
  inStockOnly?: boolean;
  /** Minor units in `currency`. */
  minPrice?: number;
  maxPrice?: number;
  sort?: SortValue;
  currency: CurrencyCode;
}

function normalise(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

export function searchScore(p: Product, q: string): number {
  const terms = normalise(q).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;
  const name = normalise(p.name);
  const hay = normalise([p.name, p.summary, p.material, p.colour, p.category, ...p.description].join(" "));
  let score = 0;
  for (const t of terms) {
    if (name.includes(t)) score += 3;
    else if (hay.includes(t)) score += 1;
    else return 0; // every term must match somewhere
  }
  return score;
}

export function queryProducts(query: ProductQuery): Product[] {
  let list = products.slice();
  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.materials?.length) {
    const m = new Set(query.materials.map((x) => x.toLowerCase()));
    list = list.filter((p) => m.has(p.material.toLowerCase()));
  }
  if (query.inStockOnly) list = list.filter(isPurchasable);
  const price = (p: Product) => priceFor(p, query.currency).amount;
  if (query.minPrice !== undefined) list = list.filter((p) => price(p) >= query.minPrice!);
  if (query.maxPrice !== undefined) list = list.filter((p) => price(p) <= query.maxPrice!);

  let scores: Map<string, number> | undefined;
  if (query.q?.trim()) {
    scores = new Map(list.map((p) => [p.id, searchScore(p, query.q!)]));
    list = list.filter((p) => scores!.get(p.id)! > 0);
  }

  switch (query.sort) {
    case "price-asc":
      list.sort((a, b) => price(a) - price(b));
      break;
    case "price-desc":
      list.sort((a, b) => price(b) - price(a));
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
      break;
    default:
      if (scores) list.sort((a, b) => scores!.get(b.id)! - scores!.get(a.id)!);
      else list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  }
  // Out-of-stock items always sink to the end.
  list.sort((a, b) => Number(!isPurchasable(a)) - Number(!isPurchasable(b)));
  return list;
}

export function getMaterials(category?: CategorySlug): string[] {
  const src = category ? products.filter((p) => p.category === category) : products;
  return [...new Set(src.map((p) => p.material).filter(Boolean))].sort();
}
