"use client";

import { useEffect } from "react";
import Script from "next/script";
import { useConsent } from "./consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google tag with Consent Mode v2. Nothing loads unless an ID is configured, and
 * the tag is only injected after the visitor grants analytics or advertising consent.
 */
export function Analytics({ gaId, adsId }: { gaId: string; adsId: string }) {
  const consent = useConsent();
  const allowed = Boolean(consent && ((gaId && consent.analytics) || (adsId && consent.marketing)));
  const primaryId = gaId || adsId;

  useEffect(() => {
    if (!allowed || !window.gtag || !consent) return;
    window.gtag("consent", "update", {
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: consent.marketing ? "granted" : "denied",
      ad_user_data: consent.marketing ? "granted" : "denied",
      ad_personalization: consent.marketing ? "granted" : "denied",
    });
  }, [allowed, consent]);

  if (!primaryId || !allowed || !consent) return null;

  const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: ${JSON.stringify(consent.analytics ? "granted" : "denied")},
  ad_storage: ${JSON.stringify(consent.marketing ? "granted" : "denied")},
  ad_user_data: ${JSON.stringify(consent.marketing ? "granted" : "denied")},
  ad_personalization: ${JSON.stringify(consent.marketing ? "granted" : "denied")}
});
gtag('js', new Date());
${gaId && consent.analytics ? `gtag('config', ${JSON.stringify(gaId)}, { anonymize_ip: true });` : ""}
${adsId && consent.marketing ? `gtag('config', ${JSON.stringify(adsId)});` : ""}
`;

  return (
    <>
      <Script id="gtag-init" strategy="afterInteractive">{init}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryId)}`} strategy="afterInteractive" />
    </>
  );
}

/** Fire an event only if the Google tag has been loaded (i.e. consent was given). */
export function trackEvent(name: string, params: Record<string, unknown>) {
  window.gtag?.("event", name, params);
}
