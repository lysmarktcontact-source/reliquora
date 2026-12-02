import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Category, Product } from "@/data/types";

/**
 * Sample appliances for previewing the design with `npm run dev`. Never loaded in a
 * production build; the data and photos are also excluded from git and Vercel.
 * Created by scripts/import-local-samples.py.
 */
export function loadLocalSamples(): { categories: Category[]; products: Product[] } {
  if (process.env.NODE_ENV !== "development") return { categories: [], products: [] };
  const file = join(process.cwd(), ".data", "local-samples.json");
  if (!existsSync(file)) return { categories: [], products: [] };
  const products = JSON.parse(readFileSync(file, "utf8")) as Product[];
  if (products.length === 0) return { categories: [], products: [] };
  return {
    products,
    categories: [
      {
        slug: "appliances",
        name: "Appliances",
        description: "Local design samples, not for sale. Visible only on this computer.",
        image: products[0].images[0],
      },
    ],
  };
}
