/**
 * Catalogue access layer. Pages never import product data directly — they go
 * through these functions, so you can swap the static demo catalogue for a
 * database, headless CMS or PIM without touching the UI.
 */
import "server-only";
import { categories as baseCategories, demoProducts } from "@/data/demo-products";
import type { Category, CategorySlug, Product } from "@/data/types";
import type { CurrencyCode } from "@/config/markets";
import { priceFor } from "./pricing";
import { isPurchasableProduct } from "./product-utils";

const categories: Category[] = [...baseCategories];
const products: Product[] = [...demoProducts];

/** Categories that currently contain at least one published (non-localOnly) product. */
export function getCategories(): Category[] {
  const used = new Set(products.filter((p) => !p.localOnly).map((p) => p.category));
  return categories.filter((c) => used.has(c.slug));
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllProducts(): Product[] {
  return products.filter((p) => !p.localOnly);
}

export function getProductBySlug(slug: string): Product | undefined {
  return getAllProducts().find((p) => p.slug === slug);
}

export function getProductsByIds(ids: string[]): Product[] {
  const set = new Set(ids);
  return getAllProducts().filter((p) => set.has(p.id));
}

export function getFeaturedProducts(limit = 8): Product[] {
  return getAllProducts().filter((p) => p.featured).slice(0, limit);
}

export function getNewProducts(limit = 4): Product[] {
  return getAllProducts().filter((p) => p.isNew).slice(0, limit);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const all = getAllProducts();
  const same = all.filter((p) => p.category === product.category && p.id !== product.id);
  const others = all.filter((p) => p.category !== product.category && p.id !== product.id);
  return [...same, ...others].slice(0, limit);
}

export function isPurchasable(p: Product): boolean {
  return isPurchasableProduct(p);
}

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

export interface ProductQuery {
  category?: CategorySlug;
  q?: string;
  franchises?: string[];
  conditions?: string[];
  manufacturers?: string[];
  gradingCompanies?: string[];
  grades?: string[];
  rarity?: string[];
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
    .replace(/[\u0300-\u036f]/g, "");
}

export function searchScore(p: Product, q: string): number {
  const terms = normalise(q).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;
  const name = normalise(p.name);
  const hay = normalise(
    [p.name, p.summary, p.franchise, p.manufacturer, p.material, p.colour, p.category, p.brand, ...p.description]
      .filter(Boolean)
      .join(" "),
  );
  let score = 0;
  for (const t of terms) {
    if (name.includes(t)) score += 3;
    else if (hay.includes(t)) score += 1;
    else return 0;
  }
  return score;
}

export function queryProducts(query: ProductQuery): Product[] {
  let list = getAllProducts().slice();
  if (query.category) list = list.filter((p) => p.category === query.category);
  if (query.franchises?.length) {
    const set = new Set(query.franchises.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.franchise.toLowerCase()));
  }
  if (query.conditions?.length) {
    const set = new Set(query.conditions.map((x) => x.toLowerCase()));
    list = list.filter((p) => set.has(p.condition.toLowerCase()));
  }
  if (query.manufacturers?.length) {
    const set = new Set(query.manufacturers.map((x) => x.toLowerCase()));
    list = list.filter((p) => p.manufacturer && set.has(p.manufacturer.toLowerCase()));
  }
  if (query.gradingCompanies?.length) {
    const set = new Set(query.gradingCompanies.map((x) => x.toLowerCase()));
    list = list.filter((p) => p.grading?.company && set.has(p.grading.company.toLowerCase()));
  }
  if (query.grades?.length) {
    const set = new Set(query.grades.map((x) => x.toLowerCase()));
    list = list.filter((p) => p.grading?.grade && set.has(p.grading.grade.toLowerCase()));
  }
  if (query.rarity?.length) {
    const set = new Set(query.rarity.map((x) => x.toLowerCase()));
    list = list.filter((p) => p.edition?.rarity && set.has(p.edition.rarity.toLowerCase()));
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
  list.sort((a, b) => Number(!isPurchasable(a)) - Number(!isPurchasable(b)));
  return list;
}

export function getFranchises(category?: CategorySlug): string[] {
  const src = category ? getAllProducts().filter((p) => p.category === category) : getAllProducts();
  return [...new Set(src.map((p) => p.franchise).filter(Boolean))].sort();
}

export function getManufacturers(category?: CategorySlug): string[] {
  const src = category ? getAllProducts().filter((p) => p.category === category) : getAllProducts();
  return [...new Set(src.map((p) => p.manufacturer).filter(Boolean) as string[])].sort();
}

export function getConditions(category?: CategorySlug): string[] {
  const src = category ? getAllProducts().filter((p) => p.category === category) : getAllProducts();
  return [...new Set(src.map((p) => p.condition).filter(Boolean))].sort();
}

/** @deprecated Use getFranchises — kept for temporary shop filter compatibility. */
export function getMaterials(category?: CategorySlug): string[] {
  return getFranchises(category);
}
