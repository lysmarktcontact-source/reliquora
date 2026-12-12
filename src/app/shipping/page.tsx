import type { Metadata } from "next";
import Link from "next/link";
import { countries, DESTINATIONS, HANDLING_DAYS, ORDER_CUTOFF, shippingZones } from "@/config/markets";
import { PolicyPage } from "@/components/content/policy-page";
import { getMarket } from "@/lib/market";
import { convertFromEur, formatMoney } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Shipping & delivery",
  description: `Delivery times and costs for orders shipped to ${DESTINATIONS}.`,
  alternates: { canonical: "/shipping" },
};

export default async function ShippingPage() {
  const market = await getMarket();
  const fmt = (eur: number) => formatMoney({ amount: convertFromEur(eur, market.currency), currency: market.currency }, market.locale);
  const zones = Object.values(shippingZones).filter((z) => countries.some((c) => c.zone === z.id));
  const zoneLabel = (z: (typeof zones)[number]) => (countries.length === 1 ? countries[0].name : z.label);
  const shipsOutsideEu = countries.some((c) => c.tax === "import-duties-may-apply");
  return (
    <PolicyPage title="Shipping & delivery" path="/shipping" updated="1 December 2026" intro={`We ship to ${DESTINATIONS}. Costs below are shown in ${market.currency}.`}>
      <h2>Costs and delivery times</h2>
      <table>
        <thead>
          <tr><th>Zone</th><th>Standard shipping</th><th>Free from</th><th>Delivery after dispatch</th></tr>
        </thead>
        <tbody>
          {zones.map((z) => (
            <tr key={z.id}>
              <td>{zoneLabel(z)}</td>
              <td>{fmt(z.standardFeeEur)}</td>
              <td>{z.freeFromEur === null ? "—" : fmt(z.freeFromEur)}</td>
              <td>{z.deliveryDays[0]}–{z.deliveryDays[1]} business days</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Orders placed before {ORDER_CUTOFF.hour}:00 (Europe/Oslo) on a business day start the handling clock the same day.
        We dispatch within {HANDLING_DAYS[0]}–{HANDLING_DAYS[1]} business days (Monday–Friday). You&apos;ll receive a tracking link by email as soon as your parcel is on its way.
      </p>

      <h2>Countries we ship to</h2>
      {zones.map((z) => (
        <div key={z.id}>
          {countries.length > 1 && <h3>{z.label}</h3>}
          <p>{countries.filter((c) => c.zone === z.id).map((c) => c.name).sort().join(", ")}</p>
        </div>
      ))}

      <h2>Taxes and duties</h2>
      <p>For deliveries within the European Union, prices include VAT and there are no additional import charges.</p>
      {shipsOutsideEu && <p>For the United Kingdom, Switzerland and Norway, your parcel is imported into a non-EU country. Local import VAT, duties and carrier handling fees may be charged by the carrier on delivery and are payable by the recipient.</p>}

      <h2>Damaged or missing parcels</h2>
      <p>If something arrives damaged or doesn&apos;t arrive at all, please <Link href="/contact?topic=order">contact us</Link> with your order number and, where relevant, a photo. We&apos;ll arrange a replacement or refund.</p>
    </PolicyPage>
  );
}
