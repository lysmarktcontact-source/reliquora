import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact & customer support",
  description: `Get in touch with ${siteConfig.name} about orders, products, delivery and returns.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const topic = (await searchParams).topic;
  const b = siteConfig.business;
  return (
    <div className="container-page grid gap-14 py-14 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="eyebrow">Customer care</p>
        <h1 className="mt-4 text-4xl md:text-5xl">How can we help?</h1>
        <p className="mt-5 leading-relaxed text-stone-600">
          Questions about an order, a product or a return? Send us a message and a real person will reply {siteConfig.contact.responseTime}.
        </p>
        <dl className="mt-10 space-y-6 text-sm">
          <div>
            <dt className="eyebrow">Email</dt>
            <dd className="mt-1.5"><a href={`mailto:${siteConfig.contact.email}`} className="link-underline text-base">{siteConfig.contact.email}</a></dd>
          </div>
          {siteConfig.contact.phone && (
            <div>
              <dt className="eyebrow">Phone</dt>
              <dd className="mt-1.5"><a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`} className="link-underline text-base">{siteConfig.contact.phone}</a></dd>
            </div>
          )}
          <div>
            <dt className="eyebrow">Hours</dt>
            <dd className="mt-1.5 text-base">{siteConfig.contact.supportHours}</dd>
          </div>
          {hasBusinessAddress() && (
            <div>
              <dt className="eyebrow">Address</dt>
              <dd className="mt-1.5 text-base not-italic">{b.legalName || siteConfig.name}<br />{b.streetAddress}<br />{b.postalCode} {b.city}<br />{b.country}</dd>
            </div>
          )}
        </dl>
        <div className="mt-10 rounded-sm bg-sand-100 p-5 text-sm">
          <p className="font-medium">Quick answers</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/shipping" className="link-underline">Delivery times &amp; costs</Link></li>
            <li><Link href="/returns" className="link-underline">How to return an item</Link></li>
            <li><Link href="/account" className="link-underline">Track orders in your account</Link></li>
          </ul>
        </div>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <ContactForm defaultTopic={typeof topic === "string" ? topic : undefined} />
      </div>
    </div>
  );
}
