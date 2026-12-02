import type { Metadata } from "next";
import Link from "next/link";
import { RETURN_WINDOW_DAYS } from "@/config/markets";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { Detail, PolicyPage } from "@/components/content/policy-page";

export const metadata: Metadata = {
  title: "Returns & refunds",
  description: `Return unused items within ${RETURN_WINDOW_DAYS} days. Information on your statutory right of withdrawal and refunds.`,
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  const b = siteConfig.business;
  return (
    <PolicyPage title="Returns & refunds" path="/returns" updated="1 December 2026" intro={`Not quite right? You can return unused items within ${RETURN_WINDOW_DAYS} days of delivery.`}>
      <h2>Our {RETURN_WINDOW_DAYS}-day return policy</h2>
      <ul>
        <li>Items must be unused, in their original condition and packaging.</li>
        <li>Candles that have been lit and bedding that has been used cannot be returned for hygiene and safety reasons, unless faulty.</li>
        <li>Refunds go back to the original payment method within 14 days of us receiving your withdrawal notice; we may withhold the refund until we&apos;ve received the goods back or you&apos;ve supplied proof of return.</li>
      </ul>

      <h2>How to return an item</h2>
      <ol>
        <li><Link href="/contact?topic=returns">Contact us</Link> with your order number and the items you&apos;d like to return.</li>
        <li>We&apos;ll confirm and send you the return address and instructions.</li>
        <li>Pack the items securely and send them back within 14 days of telling us.</li>
      </ol>

      <h2>Your statutory right of withdrawal (EU)</h2>
      <p>
        If you are a consumer in the EU, you have the right to withdraw from this contract within 14 days without giving any reason. The withdrawal period expires 14 days from the day on which you, or a third party indicated by you (other than the carrier), take physical possession of the goods.
      </p>
      <p>
        To exercise the right of withdrawal, you must inform us — <Detail value={b.legalName} missing="company name" />, <Detail value={hasBusinessAddress() ? `${b.streetAddress}, ${b.postalCode} ${b.city}, ${b.country}` : ""} missing="company address" />, {siteConfig.contact.email} — of your decision by an unequivocal statement (e.g. a letter or email). You may use the model withdrawal form below, but it is not obligatory.
      </p>
      <p>
        If you withdraw, we will reimburse all payments received from you, including standard delivery costs, without undue delay and no later than 14 days from the day we are informed of your decision. Unless agreed otherwise, the direct cost of returning the goods is borne by you. You are only liable for any diminished value of the goods resulting from handling beyond what is necessary to establish their nature, characteristics and functioning.
      </p>
      <h3>Model withdrawal form</h3>
      <p>
        To <Detail value={b.legalName} missing="company name" />, {siteConfig.contact.email}:<br />
        I/We hereby give notice that I/We withdraw from my/our contract of sale of the following goods: ___ <br />
        Ordered on ___ / received on ___ · Name of consumer(s) ___ · Address of consumer(s) ___ · Signature (only if on paper) ___ · Date ___
      </p>

      <h2>Faulty or damaged items</h2>
      <p>Your statutory warranty rights are unaffected. If an item is faulty or arrives damaged, <Link href="/contact?topic=returns">contact us</Link> and we&apos;ll repair, replace or refund it at no cost to you.</p>
    </PolicyPage>
  );
}
