/**
 * Third-party integrations. Everything is OFF unless the matching environment
 * variable is set — nothing is tracked or charged without explicit configuration.
 * See `.env.example` for the full list.
 */

/** Public (browser-safe) identifiers. */
export const publicIntegrations = {
  /** Google Analytics 4 measurement ID, e.g. G-XXXXXXX */
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
  /** Google Ads conversion ID, e.g. AW-123456789 */
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "",
  /** Google Ads purchase conversion label */
  googleAdsPurchaseLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL ?? "",
  /** Google Search Console / Merchant Center site verification token */
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ??
    "Cyk58LAeAveXBDp1woGI-dPzw2p6MHnHeIxuj0ybUa4",
};

export function hasNonEssentialTracking(): boolean {
  return Boolean(publicIntegrations.gaMeasurementId || publicIntegrations.googleAdsId);
}
