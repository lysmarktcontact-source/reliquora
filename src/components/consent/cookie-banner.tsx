"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { OPEN_EVENT, saveConsent, useConsent } from "./consent";

/**
 * Consent banner (GDPR / ePrivacy). Only rendered when a non-essential integration
 * (Google Analytics / Google Ads) is configured. "Reject" is as prominent as "Accept".
 */
export function CookieBanner({ analyticsAvailable, marketingAvailable }: { analyticsAvailable: boolean; marketingAvailable: boolean }) {
  const consent = useConsent();
  const [forcedOpen, setForcedOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const open = () => {
      setForcedOpen(true);
      setCustom(true);
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const [prev, setPrev] = useState(consent);
  if (consent !== prev) {
    setPrev(consent);
    if (consent) {
      setAnalytics(consent.analytics);
      setMarketing(consent.marketing);
    }
  }

  if (consent === undefined) return null;
  if (consent !== null && !forcedOpen) return null;

  const decide = (a: boolean, m: boolean) => {
    saveConsent(a && analyticsAvailable, m && marketingAvailable);
    setForcedOpen(false);
    setCustom(false);
  };

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl animate-fade-up rounded-lg border border-sand-200 bg-sand-50 p-5 shadow-2xl md:inset-x-auto md:right-6 md:bottom-6 md:p-6">
      <h2 id="consent-title" className="text-lg">Your privacy</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-800">
        We use essential cookies to run the shop (your cart, country and sign-in). With your permission we&apos;d also like to use
        {analyticsAvailable && " analytics cookies to understand how the site is used"}
        {analyticsAvailable && marketingAvailable && " and"}
        {marketingAvailable && " advertising cookies to measure our ads"}. You can change your choice at any time. <Link href="/cookies" className="underline underline-offset-2">Cookie policy</Link>
      </p>

      {custom && (
        <fieldset className="mt-4 space-y-3 border-t border-sand-200 pt-4 text-sm">
          <legend className="sr-only">Cookie categories</legend>
          <label className="flex items-start gap-3">
            <input type="checkbox" checked disabled className="mt-1 accent-ink-900" />
            <span><strong className="font-medium">Essential</strong> — always on; required for the shop to work.</span>
          </label>
          {analyticsAvailable && (
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 accent-ink-900" />
              <span><strong className="font-medium">Analytics</strong> — Google Analytics, anonymous usage statistics.</span>
            </label>
          )}
          {marketingAvailable && (
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1 accent-ink-900" />
              <span><strong className="font-medium">Advertising</strong> — Google Ads conversion measurement.</span>
            </label>
          )}
        </fieldset>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button type="button" className="btn btn-secondary min-h-11 px-5" onClick={() => decide(false, false)}>Reject all</button>
        <button type="button" className="btn btn-primary min-h-11 px-5" onClick={() => decide(true, true)}>Accept all</button>
        {custom ? (
          <button type="button" className="col-span-2 min-h-11 text-sm underline underline-offset-2 sm:ml-auto" onClick={() => decide(analytics, marketing)}>Save choices</button>
        ) : (
          <button type="button" className="col-span-2 min-h-11 text-sm underline underline-offset-2 sm:ml-auto" onClick={() => setCustom(true)}>Customise</button>
        )}
      </div>
    </div>
  );
}
