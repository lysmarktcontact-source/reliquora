import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/data/images";

export const metadata: Metadata = {
  title: "Our story",
  description: `${siteConfig.name} is a European boutique for premium anime resin statues, limited collectibles, and graded Pokémon cards — authenticity first.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="container-page grid items-end gap-10 pb-12 pt-12 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-7">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-5 text-5xl leading-[1.05] md:text-7xl">A vault for rare, verified collectibles.</h1>
        </div>
        <p className="leading-relaxed text-stone-600 md:col-span-4 md:col-start-9">
          <em className="font-display text-lg not-italic">Reliquora</em> takes its name from the reliquary — a vessel for precious things. We built the brand for collectors who care about authenticity, condition, and careful delivery across Europe.
        </p>
      </section>
      <div className="container-page">
        <div className="relative aspect-[16/8] overflow-hidden bg-ivory-100">
          <Image src={brandImages.display.src} alt={brandImages.display.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
      </div>
      <section className="container-page grid gap-12 py-20 md:grid-cols-3">
        {[
          {
            t: "Authenticity first",
            d: "We never invent grades, certificates, edition sizes, or supplier stock. If a detail cannot be verified, it stays off the listing.",
          },
          {
            t: "High-ticket care",
            d: "Packaging, insured shipping options, and clear processing times matter as much as the piece itself when prices sit in the €300–€1,000+ range.",
          },
          {
            t: "European focus",
            d: "Germany, France, the UK, Spain, Italy, the Netherlands and Norway — with EUR, GBP and NOK pricing kept consistent from storefront to checkout to product feeds.",
          },
        ].map((v) => (
          <div key={v.t}>
            <h2 className="text-2xl">{v.t}</h2>
            <p className="mt-3 leading-relaxed text-stone-600">{v.d}</p>
          </div>
        ))}
      </section>
      <section className="bg-sand-100">
        <div className="container-page grid items-center gap-12 py-20 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden bg-ivory-100">
            <Image src={brandImages.statue.src} alt={brandImages.statue.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl">How we choose what we sell</h2>
            <p className="mt-5 leading-relaxed text-stone-600">
              Every published product needs a defensible retail price, clear condition, and supplier paperwork. Demonstration listings are labelled and excluded from Merchant Center by default.
            </p>
            <Link href="/shop" className="btn btn-primary mt-8">
              Explore the collection
            </Link>
          </div>
        </div>
      </section>
      {siteConfig.demoMode && (
        <section id="preview" className="container-page max-w-3xl scroll-mt-24 py-20">
          <h2 className="text-3xl">About this preview</h2>
          <div className="prose-page mt-5">
            <p>
              This store is in preview. Products shown are <strong>demonstration listings</strong> for design and integration testing. Studio photography illustrates product categories without using licensed character artwork.
            </p>
            <p>
              Ordering stays disabled until real inventory, company details and payments are configured. You can browse, try the cart and create an account, but no payment is taken and no order ships.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
