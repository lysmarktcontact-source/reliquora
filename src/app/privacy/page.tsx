import type { Metadata } from "next";
import Link from "next/link";
import { publicIntegrations } from "@/config/integrations";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { Detail, PolicyPage } from "@/components/content/policy-page";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  const b = siteConfig.business;
  return (
    <PolicyPage title="Privacy policy" path="/privacy" updated="1 December 2026" intro="This policy explains what personal data we collect, why, and the rights you have under the EU General Data Protection Regulation (GDPR).">
      <h2>Who is responsible</h2>
      <p>
        The controller is <Detail value={b.legalName} missing="company name" />, <Detail value={hasBusinessAddress() ? `${b.streetAddress}, ${b.postalCode} ${b.city}, ${b.country}` : ""} missing="company address" />. Contact: <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>.
      </p>

      <h2>What we collect and why</h2>
      <table>
        <thead><tr><th>Data</th><th>Purpose</th><th>Legal basis (GDPR)</th></tr></thead>
        <tbody>
          <tr><td>Name, email, delivery address, order contents</td><td>Processing and delivering your order, customer service</td><td>Art. 6(1)(b) — contract</td></tr>
          <tr><td>Account details (name, email, password hash)</td><td>Providing your customer account</td><td>Art. 6(1)(b) — contract</td></tr>
          <tr><td>Messages sent through the contact form</td><td>Answering your enquiry</td><td>Art. 6(1)(b)/(f)</td></tr>
          <tr><td>Invoices and order records</td><td>Tax and accounting obligations</td><td>Art. 6(1)(c) — legal obligation</td></tr>
          <tr><td>Technical data (IP address, browser) in server logs</td><td>Security and preventing abuse</td><td>Art. 6(1)(f) — legitimate interest</td></tr>
          {(publicIntegrations.gaMeasurementId || publicIntegrations.googleAdsId) && (
            <tr><td>Usage and advertising data via Google tags</td><td>Analytics and ad measurement</td><td>Art. 6(1)(a) — consent</td></tr>
          )}
        </tbody>
      </table>

      <h2>Payments</h2>
      <p>Payments are processed by Stripe Payments Europe, Ltd. You enter your card details directly on Stripe&apos;s checkout page; we never receive or store full card numbers. See <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">Stripe&apos;s privacy policy</a>.</p>

      <h2>Service providers</h2>
      <p>We use carefully selected processors under data processing agreements: hosting (Vercel Inc.), database hosting, payment processing (Stripe), email delivery and shipping carriers. Where data is transferred outside the EEA, it is protected by the EU Standard Contractual Clauses or an adequacy decision (e.g. the EU–US Data Privacy Framework).</p>

      <h2>Cookies and local storage</h2>
      <p>We use only what is necessary to run the shop unless you agree otherwise. Details are in our <Link href="/cookies">Cookie policy</Link>.</p>

      <h2>How long we keep data</h2>
      <p>Order and invoice records are kept for as long as tax law requires (typically up to 10 years). Account data is kept until you delete your account. Contact form messages are deleted after 24 months.</p>

      <h2>Your rights</h2>
      <p>You have the right to access, rectify, erase, restrict and port your data, to object to processing based on legitimate interests, and to withdraw consent at any time. Email <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a> to exercise them. You can also lodge a complaint with your local data protection authority.</p>
    </PolicyPage>
  );
}
