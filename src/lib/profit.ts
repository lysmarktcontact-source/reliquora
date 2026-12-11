/**
 * High-ticket profitability calculator for administrators.
 *
 * Gross Margin (%) = (Net Sales Revenue - Cost of Goods Sold) / Net Sales Revenue × 100
 *
 * VAT / collected taxes are kept separate from net sales revenue when provided.
 * All monetary inputs are minor units of the same currency unless noted.
 */

export interface ProfitInputs {
  /** Net retail revenue after tax separation (minor units). */
  retailRevenue: number;
  /** VAT or other collected tax kept separate from revenue (minor units). */
  collectedTax?: number;
  supplierCost: number;
  supplierShipping?: number;
  internationalShipping?: number;
  packaging?: number;
  paymentProcessingFee?: number;
  currencyConversionFee?: number;
  advertisingCostPerOrder?: number;
  importDuties?: number;
  otherTaxes?: number;
  refundsAndVariable?: number;
}

export interface ProfitResult {
  retailRevenue: number;
  collectedTax: number;
  costOfGoodsSold: number;
  fulfillmentAndFees: number;
  totalEstimatedCosts: number;
  grossProfit: number;
  grossMarginPercent: number | null;
  contributionProfit: number;
  contributionMarginPercent: number | null;
}

function sum(...values: Array<number | undefined>): number {
  return values.reduce<number>((acc, v) => acc + (v ?? 0), 0);
}

export function calculateProfit(input: ProfitInputs): ProfitResult {
  const retailRevenue = Math.max(0, input.retailRevenue);
  const collectedTax = Math.max(0, input.collectedTax ?? 0);

  const costOfGoodsSold = sum(input.supplierCost, input.supplierShipping);
  const fulfillmentAndFees = sum(
    input.internationalShipping,
    input.packaging,
    input.paymentProcessingFee,
    input.currencyConversionFee,
    input.importDuties,
    input.otherTaxes,
  );
  const variableExtras = sum(input.advertisingCostPerOrder, input.refundsAndVariable);

  const totalEstimatedCosts = costOfGoodsSold + fulfillmentAndFees + variableExtras;
  const grossProfit = retailRevenue - costOfGoodsSold;
  const contributionProfit = retailRevenue - totalEstimatedCosts;

  const grossMarginPercent =
    retailRevenue > 0 ? ((retailRevenue - costOfGoodsSold) / retailRevenue) * 100 : null;
  const contributionMarginPercent =
    retailRevenue > 0 ? (contributionProfit / retailRevenue) * 100 : null;

  return {
    retailRevenue,
    collectedTax,
    costOfGoodsSold,
    fulfillmentAndFees,
    totalEstimatedCosts,
    grossProfit,
    grossMarginPercent,
    contributionProfit,
    contributionMarginPercent,
  };
}

/** Rough Stripe-like fee estimate: 1.5% + €0.25 for European cards (placeholder). */
export function estimatePaymentFee(amountMinor: number, percent = 1.5, fixedMinor = 25): number {
  return Math.round(amountMinor * (percent / 100) + fixedMinor);
}
