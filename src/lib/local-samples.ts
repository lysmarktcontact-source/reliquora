import "server-only";
import type { Category, Product } from "@/data/types";

/**
 * Local appliance samples from the previous Almavik preview are intentionally
 * disabled for Reliquora. Keep the helper so older scripts do not crash if imported.
 */
export function loadLocalSamples(): { categories: Category[]; products: Product[] } {
  return { categories: [], products: [] };
}
