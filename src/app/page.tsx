import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Package, RotateCcw } from "lucide-react";
import { DESTINATIONS, RETURN_WINDOW_DAYS } from "@/config/markets";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/data/images";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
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
      {/* Hero */}
      <section className="container-page grid items-center gap-10 pb-16 pt-8 md:grid-cols-12 md:gap-8 md:pb-24 md:pt-12">
        <div className="md:col-span-6 lg:col-span-5 lg:pr-6">
          <p className="eyebrow animate-fade-up">Homeware for slow living</p>
          <h1 className="mt-5 animate-fade-up text-[2.6rem] leading-[1.04] [animation-delay:80ms] sm:text-6xl lg:text-[4.6rem]">
            Quiet objects for <em className="font-light italic text-sea-700">coastal</em> living
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-[1.05rem] leading-relaxed text-stone-600 [animation-delay:160ms]">
            Speckled stoneware, washed linen, candles and glass — honest materials, calm colours and pieces made to be used every day.
          </p>
          <div className="mt-9 flex animate-fade-up flex-wrap gap-3 [animation-delay:240ms]">
            <Link href="/shop" className="btn btn-primary">
              Shop the collection <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/about" className="btn btn-secondary">Our story</Link>
          </div>
        </div>
        <div className="relative md:col-span-6 lg:col-span-7">
          <div className="relative aspect-[4/5] animate-fade-in overflow-hidden rounded-sm bg-sand-100 md:aspect-[5/6] lg:aspect-[11/10]">
            <Image src={brandImages.hero.src} alt={brandImages.hero.alt} fill priority sizes="(min-width: 768px) 55vw, 100vw" className="object-cover object-[50%_85%]" />
          </div>
          <div className="absolute -bottom-6 left-4 hidden max-w-[15rem] rounded-sm bg-sand-50 p-5 shadow-[0_20px_50px_-20px_rgb(26_33_31/0.35)] md:block lg:-left-10">
            <p className="eyebrow">Shipping to</p>
            <p className="mt-1.5 font-display text-2xl">{DESTINATIONS}</p>
            <p className="mt-1 text-xs leading-relaxed text-stone-500">Prices shown in your local currency, taxes included where applicable.</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="cat-title" className="container-page py-12 md:py-16">
        <div className="flex items-end justify-between gap-6">
          <h2 id="cat-title" className="text-3xl md:text-4xl">Shop by room &amp; ritual</h2>
          <Link href="/shop" className="link-underline hidden text-sm md:inline">View everything</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-sand-100">
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition duration-[1400ms] ease-[var(--ease-calm)] group-hover:scale-[1.04]" priority={i < 2} />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-sand-50">
                    <span className="font-display text-xl md:text-2xl">{c.name}</span>
                    <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured-title" className="container-page py-12 md:py-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The edit</p>
            <h2 id="featured-title" className="mt-3 text-3xl md:text-4xl">Pieces we reach for every day</h2>
          </div>
          <Link href="/shop" className="link-underline hidden text-sm md:inline">Shop all</Link>
        </div>
        <div className="mt-10">
          <ProductGrid>
            {featured.map((p) => <ProductCard key={p.id} product={p} market={market} />)}
          </ProductGrid>
        </div>
      </section>

      {/* Editorial */}
      <section aria-labelledby="ethos-title" className="my-12 bg-sand-100 md:my-20">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24">
          <div className="relative aspect-[10/7] overflow-hidden rounded-sm">
            <Image src={brandImages.livingRoom.src} alt={brandImages.livingRoom.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow">Our approach</p>
            <h2 id="ethos-title" className="mt-4 text-3xl leading-tight md:text-[2.75rem]">Fewer, better things — chosen to live with for years.</h2>
            <p className="mt-5 max-w-lg leading-relaxed text-stone-600">
              We look for natural materials, honest construction and quiet design that won&apos;t date. Every piece should feel good in the hand and earn its place on the shelf.
            </p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
              {[
                { icon: Leaf, title: "Natural materials", text: "Stoneware, linen, wool, brass, glass and seagrass." },
                { icon: Package, title: `Shipped to ${DESTINATIONS}`, text: `Prices in ${market.currency} for ${market.name}.` },
                { icon: RotateCcw, title: `${RETURN_WINDOW_DAYS}-day returns`, text: "Changed your mind? Send it back." },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Icon className="h-5 w-5 text-sea-600" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-stone-500">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* New in */}
      {newIn.length > 0 && (
        <section aria-labelledby="new-title" className="container-page py-12 md:py-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Just arrived</p>
              <h2 id="new-title" className="mt-3 text-3xl md:text-4xl">New in</h2>
            </div>
            <Link href="/shop?sort=newest" className="link-underline hidden text-sm md:inline">See all new</Link>
          </div>
          <div className="mt-10">
            <ProductGrid>
              {newIn.map((p) => <ProductCard key={p.id} product={p} market={market} />)}
            </ProductGrid>
          </div>
        </section>
      )}

      {/* Story banner */}
      <section aria-labelledby="story-title" className="container-page py-12 md:py-16">
        <div className="relative overflow-hidden rounded-sm bg-ink-900 text-sand-50">
          <div className="grid md:grid-cols-2">
            <div className="flex flex-col justify-center p-8 md:p-14 lg:p-20">
              <p className="eyebrow !text-sand-300">The name</p>
              <h2 id="story-title" className="mt-4 text-3xl leading-tight md:text-5xl">
                <em className="italic">Alma</em>, the soul. <em className="italic">Vik</em>, the bay.
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-sand-300">
                A bay is where the sea slows down — a quiet, sheltered calm we&apos;d like more of at home. That&apos;s the feeling behind everything we make.
              </p>
              <Link href="/about" className="btn btn-light mt-8 self-start">Read our story</Link>
            </div>
            <div className="relative min-h-[22rem]">
              <Image src={brandImages.coast.src} alt={brandImages.coast.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Service strip */}
      <section aria-label="Customer service" className="container-page pt-8">
        <ul className="grid gap-6 border-t border-sand-200 pt-10 text-sm sm:grid-cols-3">
          <li>
            <p className="font-medium">Delivery to {market.name}</p>
            <p className="mt-1 text-stone-500">
              {shipping.freeFrom ? `Free over ${formatMoney(shipping.freeFrom, market.locale)}` : "Calculated at checkout"} · {shipping.deliveryDays[0]}–{shipping.deliveryDays[1]} business days.{" "}
              <Link href="/shipping" className="underline underline-offset-2">Details</Link>
            </p>
          </li>
          <li>
            <p className="font-medium">{RETURN_WINDOW_DAYS}-day returns</p>
            <p className="mt-1 text-stone-500">
              Plus your statutory 14-day right of withdrawal in the EU. <Link href="/returns" className="underline underline-offset-2">How returns work</Link>
            </p>
          </li>
          <li>
            <p className="font-medium">Questions?</p>
            <p className="mt-1 text-stone-500">
              Write to <a href={`mailto:${siteConfig.contact.email}`} className="underline underline-offset-2">{siteConfig.contact.email}</a> — we reply {siteConfig.contact.responseTime}.
            </p>
          </li>
        </ul>
      </section>
    </>
  );
}
