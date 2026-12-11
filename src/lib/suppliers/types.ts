import { z } from "zod";

const inventoryInteger = z.union([
  z.number(),
  z.string().trim().regex(/^\d+$/).transform(Number),
]).pipe(z.number().int().min(0).max(2_147_483_647));

/** Staging fields, not a publishable product. Prices are EUR cents. */
export const supplierProductSchema = z.strictObject({
  sku: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(160),
  priceEur: inventoryInteger,
  stock: inventoryInteger,
});

export type SupplierProduct = z.infer<typeof supplierProductSchema>;
export type ImportFormat = "csv" | "json";
export type ImportResult =
  | { ok: true; products: SupplierProduct[] }
  | { ok: false; errors: string[] };
