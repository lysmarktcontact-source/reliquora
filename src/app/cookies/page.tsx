import type { Metadata } from "next";
import { hasNonEssentialTracking, publicIntegrations } from "@/config/integrations";
import { PolicyPage } from "@/components/content/policy-page";
import { CookieSettingsLink } from "@/components/consent/cookie-settings-link";

export const metadata: Metadata = { title: "Cookie policy", alternates: { canonical: "/cookies" } };

export default function CookiesPage() {
  const tracking = hasNonEssentialTracking();
  return (
    <PolicyPage title="Cookie policy" path="/cookies" updated="1 December 2026" intro="We keep cookies to a minimum. Essential storage makes the shop work; anything else only runs with your consent.">
      <h2>Essential (always active)</h2>
      <table>
        <thead><tr><th>Name</th><th>Type</th><th>Purpose</th><th>Duration</th></tr></thead>
        <tbody>
          <tr><td>hv_country</td><td>Cookie</td><td>Remembers your shipping country and currency</td><td>12 months</td></tr>
          <tr><td>hv_session</td><td>Cookie (HttpOnly)</td><td>Keeps you signed in to your account</td><td>30 days</td></tr>
          <tr><td>hv-cart</td><td>Local storage</td><td>Remembers the items in your cart</td><td>Until cleared</td></tr>
          <tr><td>hv-wishlist</td><td>Local storage</td><td>Remembers products you saved</td><td>Until cleared</td></tr>
          <tr><td>hv-consent</td><td>Local storage</td><td>Stores your cookie choices</td><td>Until cleared</td></tr>
        </tbody>
      </table>
      <p>Stripe may set its own essential cookies on its checkout page to prevent fraud.</p>

      <h2>Analytics &amp; advertising (optional)</h2>
      {tracking ? (
        <>
          <p>With your consent we load the Google tag{publicIntegrations.gaMeasurementId ? " for Google Analytics 4" : ""}{publicIntegrations.googleAdsId ? " and Google Ads conversion measurement" : ""}. Google may set cookies such as <code>_ga</code> and <code>_gcl_au</code>. Nothing is loaded until you opt in, and you can change your mind at any time.</p>
          <p><CookieSettingsLink className="btn btn-secondary min-h-10 px-5" /></p>
        </>
      ) : (
        <p>We currently don&apos;t use any analytics or advertising cookies.</p>
      )}
    </PolicyPage>
  );
}
