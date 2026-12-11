"use client";

import { useState } from "react";
import { calculateProfit, estimatePaymentFee, type ProfitInputs } from "@/lib/profit";

const fields = {
  retailRevenue: "Retail revenue (net)", collectedTax: "Collected tax",
  supplierCost: "Supplier cost", supplierShipping: "Supplier shipping",
  internationalShipping: "International shipping", packaging: "Packaging",
  paymentProcessingFee: "Payment fee", currencyConversionFee: "FX fee",
  advertisingCostPerOrder: "Ads CPA", importDuties: "Import duties",
  otherTaxes: "Other taxes", refundsAndVariable: "Refunds and variable costs",
} satisfies Record<keyof ProfitInputs, string>;
const keys = Object.keys(fields) as (keyof ProfitInputs)[];
const euros = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" });
const percent = (n: number | null) => n === null ? "—" : `${n.toFixed(2)}%`;

export function ProfitCalculator() {
  const [values, setValues] = useState<Partial<Record<keyof ProfitInputs, string>>>({});
  const inputs: ProfitInputs = { retailRevenue: 0, supplierCost: 0 };
  const invalid = new Set<keyof ProfitInputs>();
  for (const key of keys) {
    const raw = values[key] || "0";
    const cents = Math.round(Number(raw) * 100);
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw) || !Number.isSafeInteger(cents)) invalid.add(key);
    inputs[key] = cents;
  }
  const result = invalid.size ? null : calculateProfit(inputs);
  const charge = inputs.retailRevenue + (inputs.collectedTax ?? 0);
  const metrics = [
    ["Gross profit", result && euros.format(result.grossProfit / 100)],
    ["Gross margin", result && percent(result.grossMarginPercent)],
    ["Contribution profit", result && euros.format(result.contributionProfit / 100)],
    ["Contribution margin", result && percent(result.contributionMarginPercent)],
  ] as const;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[2fr_1fr]">
      <div>
        <div className="grid gap-4 sm:grid-cols-2">
          {keys.map((key) => <label key={key}>
            <span className="label">{fields[key]} (€)</span>
            <input className="field" inputMode="decimal" placeholder="0.00"
              aria-invalid={invalid.has(key)} value={values[key] ?? ""}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
          </label>)}
        </div>
        {invalid.size > 0 && <p role="alert" className="mt-3 text-danger">Use non-negative euro amounts with up to two decimal places (e.g. 12.50).</p>}
        <button type="button" className="btn btn-secondary mt-5" disabled={invalid.has("retailRevenue") || invalid.has("collectedTax") || !Number.isSafeInteger(charge) || charge <= 0}
          onClick={() => setValues({ ...values, paymentProcessingFee: (estimatePaymentFee(charge) / 100).toFixed(2) })}>
          Estimate payment fee
        </button>
        <p className="mt-2 text-sm text-stone-600">Estimate: 1.5% of revenue plus collected tax, then €0.25 per charge. You can edit the fee.</p>
      </div>
      <section className="border-t-2 border-gold-500 bg-ink-900 p-6 text-sand-50">
        <h2 className="text-2xl">Order estimate</h2>
        <dl aria-live="polite" className="mt-4 divide-y divide-stone-600">
          {metrics.map(([label, value]) => <div key={label} className="flex items-baseline justify-between gap-3 py-3">
            <dt>{label}</dt><dd className="text-lg tabular-nums">{value ?? "—"}</dd>
          </div>)}
        </dl>
      </section>
    </div>
  );
}
