import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info, Truck } from "lucide-react";
import { HANDLING_DAYS, RETURN_WINDOW_DAYS, shippingZones } from "@/config/markets";
import { siteConfig } from "@/config/site";
import { AddToCart } from "@/components/product/add-to-cart";
import { Gallery } from "@/components/product/gallery";
import { Price } from "@/components/product/price";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
import { WishlistButton } from "@/components/product/wishlist-button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { getAllProducts, getCategory, getProductBySlug, getRelatedProducts, isPurchasable } from "@/lib/catalog";
import { getMarket } from "@/lib/market";
import { formatMoney, priceFor, shippingFor } from "@/lib/pricing";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.summary,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: {
      type: "website",
      title: p.name,
      description: p.summary,
      url: `/products/${p.slug}`,
      images: p.images.map((i) => ({ url: i.src, width: i.width, height: i.height, alt: i.alt })),
    },
  };
}

const schemaAvailability = {
  in_stock: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
  preorder: "https://schema.org/PreOrder",
} as const;

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [{ slug }, market] = await Promise.all([params, getMarket()]);
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategory(product.category)!;
  const price = priceFor(product, market.currency);
  const available = isPurchasable(product);
  const availability = available ? product.availability : "out_of_stock";
  const shipping = shippingFor(market, price.amount);
  const zone = shippingZones[market.zone];
  const related = getRelatedProducts(product, 4);
  const url = `${siteConfig.url}/products/${product.slug}`;

  return (
    <>
      <div className="container-page pt-6">
        <Breadcrumbs items={[{ name: "Shop", href: "/shop" }, { name: category.name, href: `/shop/${category.slug}` }, { name: product.name, href: `/products/${product.slug}` }]} />
      </div>

      <div className="container-page mt-6 grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Gallery images={product.images} name={product.name} contain={product.localOnly} />
        </div>

        <div className="lg:col-span-5 lg:pt-4">
          <p className="eyebrow">{category.name}</p>
          <h1 className="mt-3 text-[2.1rem] leading-tight md:text-5xl">{product.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <Price money={price} locale={market.locale} className="text-xl" />
            <span className="text-xs text-stone-500">
              {market.tax === "eu-vat-included" ? "incl. VAT" : "excl. import duties & taxes"}
            </span>
          </div>
          <p className="mt-5 leading-relaxed text-stone-600">{product.summary}</p>

          {product.isDemo ? (
            <p className="mt-6 flex items-center gap-2 text-sm text-stone-600">
              <span className="h-2 w-2 rounded-full bg-stone-400" aria-hidden="true" />
              Sample, not for sale
            </p>
          ) : (
            <p className={`mt-6 flex items-center gap-2 text-sm ${available ? "text-success" : "text-danger"}`}>
              <span className={`h-2 w-2 rounded-full ${available ? "bg-success" : "bg-danger"}`} aria-hidden="true" />
              {available ? (product.stock <= 5 ? `In stock — only ${product.stock} left` : "In stock, ready to ship") : "Sold out"}
            </p>
          )}

          {!product.localOnly && <div className="mt-6 space-y-3">
            <AddToCart productId={product.id} name={product.name} available={available} maxQuantity={product.stock} price={price.amount} currency={price.currency} />
            <WishlistButton productId={product.id} productName={product.name} variant="full" />
          </div>}

          {!product.localOnly && <div className="mt-6 flex gap-3 rounded-sm bg-sand-100 p-4 text-sm">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-sea-600" aria-hidden="true" />
            <p className="text-ink-800">
              Delivery to {market.name} in {zone.deliveryDays[0]}–{zone.deliveryDays[1]} business days after dispatch.{" "}
              {shipping.freeFrom ? <>Free shipping over {formatMoney(shipping.freeFrom, market.locale)}.</> : null}{" "}
              <Link href="/shipping" className="underline underline-offset-2">Shipping info</Link>
            </p>
          </div>}

          {product.isDemo && (
            <p className="mt-4 flex gap-2 text-xs leading-relaxed text-stone-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Sample listing: details and photography illustrate the planned product and are not yet for sale.
            </p>
          )}

          <div className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Description <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
                {product.description.map((d) => <p key={d}>{d}</p>)}
              </div>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Details &amp; dimensions <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {product.details.map((d) => (
                  <div key={d.label} className="contents">
                    <dt className="text-stone-500">{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
                <dt className="text-stone-500">Colour</dt>
                <dd>{product.colour}</dd>
                <dt className="text-stone-500">SKU</dt>
                <dd>{product.sku}</dd>
              </dl>
            </details>
            {product.care && (
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                  Care <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-stone-600">
                  {product.care.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </details>
            )}
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Returns <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Return unused items within {RETURN_WINDOW_DAYS} days of delivery. EU customers also have a statutory 14-day right of withdrawal. <Link href="/returns" className="underline underline-offset-2">Read the returns policy</Link>.
              </p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-page mt-24">
          <h2 id="related-title" className="text-3xl">You may also like</h2>
          <div className="mt-8">
            <ProductGrid>
              {related.map((p) => <ProductCard key={p.id} product={p} market={market} />)}
            </ProductGrid>
          </div>
        </section>
      )}

      {!product.isDemo && <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          "@id": `${url}#product`,
          name: product.name,
          description: [product.summary, ...product.description].join(" "),
          sku: product.sku,
          ...(product.gtin ? { gtin: product.gtin } : {}),
          ...(product.mpn ? { mpn: product.mpn } : {}),
          image: product.images.map((i) => i.src),
          brand: { "@type": "Brand", name: siteConfig.name },
          material: product.material,
          color: product.colour,
          category: category.name,
          url,
          offers: {
            "@type": "Offer",
            url,
            price: (price.amount / 100).toFixed(2),
            priceCurrency: price.currency,
            availability: schemaAvailability[availability],
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: siteConfig.name },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: { "@type": "MonetaryAmount", value: (shipping.fee.amount / 100).toFixed(2), currency: shipping.fee.currency },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: market.code },
              deliveryTime: {
                "@type": "ShippingDeliveryTime",
                handlingTime: { "@type": "QuantitativeValue", minValue: HANDLING_DAYS[0], maxValue: HANDLING_DAYS[1], unitCode: "DAY" },
                transitTime: { "@type": "QuantitativeValue", minValue: zone.deliveryDays[0], maxValue: zone.deliveryDays[1], unitCode: "DAY" },
              },
            },
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: market.code,
              returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
              merchantReturnDays: RETURN_WINDOW_DAYS,
              returnMethod: "https://schema.org/ReturnByMail",
            },
          },
        }}
      />}
    </>
  );
}
