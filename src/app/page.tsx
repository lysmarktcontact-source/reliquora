import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, Package, ShieldCheck } from "lucide-react";
import { DESTINATIONS, RETURN_WINDOW_DAYS } from "@/config/markets";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/data/images";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
import { NewsletterForm } from "@/components/content/newsletter-form";
import { getCategories, getFeaturedProducts, getNewProducts } from "@/lib/catalog";
import { getMarket } from "@/lib/market";
import { formatMoney, shippingFor } from "@/lib/pricing";

export default async function HomePage() {
  const market = await getMarket();
  const categories = getCategories();
  const featured = getFeaturedProducts(4);
  const newIn = getNewProducts(4);
  const shipping = shippingFor(market, 0);

  return (
    <>
      <section className="relative min-h-[78vh] overflow-hidden bg-charcoal-900 text-ivory-50">
        <Image
          src={brandImages.hero.src}
          alt={brandImages.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/90 via-charcoal-900/55 to-charcoal-900/25" />
        <div className="container-page relative flex min-h-[78vh] flex-col justify-end pb-16 pt-28 md:pb-24 md:pt-32">
          <p className="eyebrow animate-fade-up !text-gold-400">Premium collectibles · Europe</p>
          <h1 className="mt-5 max-w-3xl animate-fade-up font-display text-[2.8rem] leading-[1.02] [animation-delay:80ms] sm:text-6xl lg:text-[5rem]">
            {siteConfig.name}
          </h1>
          <p className="mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-ivory-200 [animation-delay:160ms]">
            Rare anime statues, limited editions, and graded Pokémon cards — authenticated, insured, and prepared for European collectors.
          </p>
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
            <Link href="/shop" className="btn btn-gold">
              Explore the collection <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/about" className="btn border border-ivory-200/40 text-ivory-50 hover:bg-ivory-50 hover:text-charcoal-900">
              Our standards
            </Link>
          </div>
          <p className="mt-8 text-xs tracking-wide text-ivory-300/80">
            Shipping to {DESTINATIONS} · Prices in {market.currency}
            {shipping.freeFrom ? ` · Free shipping from ${formatMoney(shipping.freeFrom, market.locale)}` : ""}
          </p>
        </div>
      </section>

      <section aria-labelledby="cat-title" className="container-page py-16 md:py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Categories</p>
            <h2 id="cat-title" className="mt-3 text-3xl md:text-4xl">Shop by collection</h2>
          </div>
          <Link href="/shop" className="link-underline hidden text-sm md:inline">View everything</Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 md:gap-5">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-ivory-100">
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    sizes="(min-width: 1024px) 18vw, (min-width: 768px) 30vw, 50vw"
                    className="object-cover transition duration-[1400ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]"
                    priority={i < 2}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-transparent" />
                  <div className="absolute inset-x-3 bottom-3 text-ivory-50">
                    <span className="font-display text-lg leading-tight md:text-xl">{c.name}</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="section-rule mx-auto max-w-5xl" aria-hidden="true" />

      <section aria-labelledby="featured-title" className="container-page py-16 md:py-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The vault</p>
            <h2 id="featured-title" className="mt-3 text-3xl md:text-4xl">Featured high-ticket pieces</h2>
            <p className="mt-3 max-w-xl text-stone-600">Selected for rarity, presentation, and collector demand — never priced arbitrarily.</p>
          </div>
          <Link href="/shop" className="link-underline hidden text-sm md:inline">Shop all</Link>
        </div>
        <div className="mt-10">
          <ProductGrid>
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} market={market} />
            ))}
          </ProductGrid>
        </div>
      </section>

      <section aria-labelledby="auth-title" className="bg-charcoal-900 text-ivory-50">
        <div className="container-page grid gap-12 py-16 md:grid-cols-2 md:gap-16 md:py-24">
          <div>
            <p className="eyebrow !text-gold-400">Trust</p>
            <h2 id="auth-title" className="mt-4 text-3xl leading-tight md:text-[2.75rem]">
              Authenticity before everything else
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-ivory-200">
              Reliquora only publishes products with defensible provenance. Grading, edition size, and licensing details appear only when verified — never invented for marketing.
            </p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {[
              { icon: BadgeCheck, title: "Verified details", text: "Certificates, grades and edition claims only when documented." },
              { icon: ShieldCheck, title: "Condition clarity", text: "Sealed, graded, or new — stated plainly on every listing." },
              { icon: Lock, title: "Secure checkout", text: "Prepared for Stripe with webhook-verified payments." },
              { icon: Package, title: "Insured shipping", text: "High-ticket fulfilment with tracked, insured options where available." },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="border border-ivory-50/10 bg-charcoal-800/60 p-5">
                <Icon className="h-5 w-5 text-gold-400" aria-hidden="true" />
                <p className="mt-3 font-medium">{title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ivory-300">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {newIn.length > 0 && (
        <section aria-labelledby="new-title" className="container-page py-16 md:py-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Arrivals</p>
              <h2 id="new-title" className="mt-3 text-3xl md:text-4xl">New to the vault</h2>
            </div>
          </div>
          <div className="mt-10">
            <ProductGrid>
              {newIn.map((p) => (
                <ProductCard key={p.id} product={p} market={market} />
              ))}
            </ProductGrid>
          </div>
        </section>
      )}

      <section aria-labelledby="story-title" className="container-page grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24">
        <div className="relative aspect-[4/3] overflow-hidden bg-ivory-100">
          <Image src={brandImages.display.src} alt={brandImages.display.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="eyebrow">Brand story</p>
          <h2 id="story-title" className="mt-4 text-3xl leading-tight md:text-[2.75rem]">
            A boutique built for serious collectors
          </h2>
          <p className="mt-5 max-w-lg leading-relaxed text-stone-600">
            Reliquora — from <em>reliquary</em>, a place for precious things — is designed for European collectors who value authenticity, careful packing, and clear communication over volume discounting.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-stone-600">
            <li>· {RETURN_WINDOW_DAYS}-day returns policy framework (EU withdrawal rights apply)</li>
            <li>· Currency display in EUR / GBP based on your country</li>
            <li>· Demo catalogue clearly labelled until real inventory is connected</li>
          </ul>
          <Link href="/about" className="btn btn-primary mt-8">
            Read our standards
          </Link>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="border-y border-sand-200 bg-ivory-100/70">
        <div className="container-page max-w-3xl py-16 md:py-20">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq-title" className="mt-3 text-3xl">Collector questions</h2>
          <div className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {[
              {
                q: "Are these products real inventory?",
                a: "The current catalogue is a clearly labelled demonstration set for design and integration testing. Real products will only publish after supplier verification.",
              },
              {
                q: "Do you invent grades or edition numbers?",
                a: "No. Grading company, grade, certification ID and edition details appear only when documented.",
              },
              {
                q: "Which countries do you ship to?",
                a: `Initially ${DESTINATIONS}. Country and currency can be changed from the header.`,
              },
              {
                q: "Is checkout live?",
                a: "Checkout activates only when Stripe keys and a database are configured. Demo mode never simulates a successful paid order in production.",
              },
            ].map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium">
                  {item.q}
                  <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="news-title" className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Newsletter</p>
          <h2 id="news-title" className="mt-3 text-3xl md:text-4xl">Collector notes</h2>
          <p className="mt-4 text-stone-600">
            Occasional drops, authenticity notes, and shipping updates. No spam. Unsubscribe any time.
          </p>
          <div className="mt-8">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
