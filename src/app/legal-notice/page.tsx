import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { Detail, PolicyPage } from "@/components/content/policy-page";

export const metadata: Metadata = { title: "Legal notice", alternates: { canonical: "/legal-notice" } };

export default function LegalNoticePage() {
  const b = siteConfig.business;
  return (
    <PolicyPage title="Legal notice" path="/legal-notice" updated="1 December 2026" intro="Information provided under applicable EU e-commerce disclosure requirements (e.g. § 5 DDG in Germany).">
      <h2>Company</h2>
      <p>
        <Detail value={b.legalName} missing="legal company name" /><br />
        <Detail value={b.streetAddress} missing="street address" /><br />
        <Detail value={[b.postalCode, b.city].filter(Boolean).join(" ")} missing="postal code and city" /><br />
        <Detail value={b.country} missing="country" />
      </p>
      <h2>Represented by</h2>
      <p><Detail value={b.representative} missing="managing director / owner" /></p>
      <h2>Contact</h2>
      <p>Email: <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>{siteConfig.contact.phone && <><br />Phone: {siteConfig.contact.phone}</>}</p>
      <h2>Registration</h2>
      <p>Company register / number: <Detail value={b.registrationNumber} /></p>
      <h2>VAT</h2>
      <p>VAT identification number: <Detail value={b.vatId} /></p>
    </PolicyPage>
  );
}
