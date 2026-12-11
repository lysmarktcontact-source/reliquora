import { requireAdmin } from "@/lib/admin";
import { ProfitCalculator } from "./profit-calculator";

export default async function ProfitPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-4xl">Profit calculator</h1>
      <p className="max-w-3xl text-stone-600">Estimate the margin on one order in euros. Enter retail revenue excluding collected tax. Tax is part of the payment charge, but not sales revenue. These estimates are not saved.</p>
      <ProfitCalculator />
    </>
  );
}
