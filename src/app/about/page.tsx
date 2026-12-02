import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/data/images";

export const metadata: Metadata = {
  title: "Our story",
  description: `${siteConfig.name} makes calm, considered homeware from natural materials. Read about the name, the ideas and how we work.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <section className="container-page grid items-end gap-10 pb-12 pt-12 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-7">
          <p className="eyebrow">Our story</p>
          <h1 className="mt-5 text-5xl leading-[1.05] md:text-7xl">A soul, a bay, and a slower kind of home.</h1>
        </div>
        <p className="leading-relaxed text-stone-600 md:col-span-4 md:col-start-9">
          <em className="font-display text-lg not-italic">Alma</em> is the soul in Spanish; <em className="font-display text-lg not-italic">vik</em> is a bay in the Scandinavian languages. Together they suggest a calm, sheltered place. We think homes could use more of it.
        </p>
      </section>
      <div className="container-page">
        <div className="relative aspect-[16/8] overflow-hidden rounded-sm">
          <Image src={brandImages.studio.src} alt={brandImages.studio.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
      </div>
      <section className="container-page grid gap-12 py-20 md:grid-cols-3">
        {[
          { t: "Natural materials", d: "Stoneware, linen, wool, brass, glass and plant fibres — materials that age well and feel good to live with." },
          { t: "Made to be used", d: "Nothing too precious for a Tuesday. We choose pieces that work hard every day and still look calm on the shelf." },
          { t: "Honest by default", d: "Clear prices in your currency, real delivery times, and an easy way to send things back if they're not right." },
        ].map((v) => (
          <div key={v.t}>
            <h2 className="text-2xl">{v.t}</h2>
            <p className="mt-3 leading-relaxed text-stone-600">{v.d}</p>
          </div>
        ))}
      </section>
      <section className="bg-sand-100">
        <div className="container-page grid items-center gap-12 py-20 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
            <Image src={brandImages.wheel.src} alt={brandImages.wheel.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl">How we choose what we sell</h2>
            <p className="mt-5 leading-relaxed text-stone-600">
              Every piece is chosen for material, construction and longevity first, and for looks second. We would rather offer a small collection we fully stand behind than an endless catalogue.
            </p>
            <Link href="/shop" className="btn btn-primary mt-8">Explore the collection</Link>
          </div>
        </div>
      </section>
      {siteConfig.demoMode && (
        <section id="preview" className="container-page max-w-3xl scroll-mt-24 pt-20">
          <h2 className="text-3xl">About this preview</h2>
          <div className="prose-page mt-5">
            <p>
              This store is in preview. The products shown are <strong>sample listings</strong> used to design and test the shop; their photography comes from Unsplash and illustrates the type of product planned. Prices, stock and specifications are illustrative.
            </p>
            <p>
              Ordering is disabled until real inventory, company details and payments are configured. You can browse, try the cart and create an account, but no payment can be taken and no order will be shipped.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
