import type { Product } from "@/data/types";

/** Client-safe helper (no server-only imports). */
export function isPurchasableProduct(p: Product): boolean {
  return p.availability !== "out_of_stock" && p.stock > 0;
}
