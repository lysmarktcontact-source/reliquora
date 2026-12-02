import type { Metadata } from "next";
import Link from "next/link";
import { RETURN_WINDOW_DAYS } from "@/config/markets";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { Detail, PolicyPage } from "@/components/content/policy-page";

export const metadata: Metadata = { title: "Terms & conditions", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  const b = siteConfig.business;
  return (
    <PolicyPage title="Terms & conditions" path="/terms" updated="1 December 2026">
      <h2>1. Who we are</h2>
      <p>
        These terms apply to purchases from {siteConfig.domain}, operated by <Detail value={b.legalName} missing="company name" />, <Detail value={hasBusinessAddress() ? `${b.streetAddress}, ${b.postalCode} ${b.city}, ${b.country}` : ""} missing="company address" />, registration no. <Detail value={b.registrationNumber} />, VAT ID <Detail value={b.vatId} />.
      </p>
      <h2>2. Contract</h2>
      <p>Product listings are an invitation to make an offer. By completing payment you make a binding offer; the contract is concluded when we send the order confirmation email. The contract language is English.</p>
      <h2>3. Prices and payment</h2>
      <p>Prices are shown in the currency of your selected country. For EU deliveries prices include VAT. Shipping costs are shown before you pay. For deliveries outside the EU, import duties and taxes may be charged on delivery. Payment is processed by Stripe; available payment methods are shown at checkout.</p>
      <h2>4. Delivery</h2>
      <p>We deliver to the countries listed on our <Link href="/shipping">Shipping page</Link>. Delivery times are estimates. Risk passes to you on delivery.</p>
      <h2>5. Right of withdrawal and returns</h2>
      <p>Consumers in the EU have a statutory 14-day right of withdrawal. In addition we offer a voluntary {RETURN_WINDOW_DAYS}-day return window. See <Link href="/returns">Returns &amp; refunds</Link> for details and the model withdrawal form.</p>
      <h2>6. Warranty</h2>
      <p>The statutory legal guarantee of conformity applies. Natural variations in handmade and natural-material products (glaze, colour, texture) are not defects.</p>
      <h2>7. Liability</h2>
      <p>We are liable without limitation for intent, gross negligence and injury to life, body or health. Otherwise, liability is limited to foreseeable damage typical for the contract. Mandatory consumer protection law of your country of residence remains unaffected.</p>
      <h2>8. Online dispute resolution</h2>
      <p>We are neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board, unless required by law. Please contact us first — we&apos;re happy to help.</p>
      <h2>9. Governing law</h2>
      <p>The law of <Detail value={b.country} missing="country of registration" /> applies, without prejudice to mandatory consumer protection provisions of your country of residence.</p>
    </PolicyPage>
  );
}
