import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Info, ShieldCheck, Truck } from "lucide-react";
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
  const processing = product.processingDays ?? HANDLING_DAYS;

  return (
    <>
      <div className="container-page pt-6">
        <Breadcrumbs
          items={[
            { name: "Shop", href: "/shop" },
            { name: category.name, href: `/shop/${category.slug}` },
            { name: product.name, href: `/products/${product.slug}` },
          ]}
        />
      </div>

      <div className="container-page mt-6 grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Gallery images={product.images} name={product.name} contain={product.localOnly} />
        </div>

        <div className="lg:col-span-5 lg:pt-4">
          <p className="eyebrow">
            {category.name}
            {product.franchise ? ` · ${product.franchise}` : ""}
          </p>
          <h1 className="mt-3 text-[2.1rem] leading-tight md:text-5xl">{product.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <Price money={price} locale={market.locale} className="text-xl" />
            <span className="text-xs text-stone-500">
              Charged in {market.currency}
              {market.tax === "eu-vat-included" ? " · incl. VAT" : " · excl. import duties & taxes"}
            </span>
          </div>
          <p className="mt-5 leading-relaxed text-stone-600">{product.summary}</p>

          {product.isDemo ? (
            <p className="mt-6 flex items-center gap-2 text-sm text-stone-600">
              <span className="h-2 w-2 bg-gold-500" aria-hidden="true" />
              Demonstration listing — not real inventory
            </p>
          ) : (
            <p className={`mt-6 flex items-center gap-2 text-sm ${available ? "text-success" : "text-danger"}`}>
              <span className={`h-2 w-2 ${available ? "bg-success" : "bg-danger"}`} aria-hidden="true" />
              {available
                ? product.availability === "preorder"
                  ? "Available for pre-order"
                  : product.stock <= 5
                    ? `In stock — only ${product.stock} left`
                    : "In stock"
                : "Sold out"}
            </p>
          )}

          {!product.localOnly && (
            <div className="mt-6 space-y-3">
              {product.isDemo ? (
                <div className="space-y-3">
                  <button type="button" disabled className="btn btn-primary w-full">
                    Demonstration only
                  </button>
                  <p className="text-sm text-stone-500">
                    This listing is for design and integration testing. Wishlist still works; checkout stays off until real inventory is published.
                  </p>
                </div>
              ) : (
                <AddToCart
                  productId={product.id}
                  name={product.name}
                  available={available}
                  maxQuantity={Math.max(product.stock, 1)}
                  price={price.amount}
                  currency={price.currency}
                />
              )}
              <WishlistButton productId={product.id} productName={product.name} variant="full" />
            </div>
          )}

          {!product.localOnly && (
            <div className="mt-6 flex gap-3 bg-sand-100 p-4 text-sm">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
              <p className="text-ink-800">
                Estimated processing {processing[0]}–{processing[1]} business days, then delivery to {market.name} in{" "}
                {zone.deliveryDays[0]}–{zone.deliveryDays[1]} business days.{" "}
                {shipping.freeFrom ? <>Free shipping over {formatMoney(shipping.freeFrom, market.locale)}. </> : null}
                {product.shippingInsuranceAvailable ? "Shipping insurance options available where offered by the carrier. " : null}
                <Link href="/shipping" className="underline underline-offset-2">
                  Shipping info
                </Link>
              </p>
            </div>
          )}

          {product.isDemo && (
            <p className="mt-4 flex gap-2 text-xs leading-relaxed text-stone-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Demonstration listing for design and integration testing. Not submitted to Merchant Center by default.
            </p>
          )}

          <div className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Description{" "}
                <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-600">
                {product.description.map((d) => (
                  <p key={d}>{d}</p>
                ))}
              </div>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Specifications{" "}
                <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {product.details.map((d) => (
                  <div key={d.label} className="contents">
                    <dt className="text-stone-500">{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
                {product.manufacturer && (
                  <>
                    <dt className="text-stone-500">Manufacturer</dt>
                    <dd>{product.manufacturer}</dd>
                  </>
                )}
                {product.dimensions && (
                  <>
                    <dt className="text-stone-500">Dimensions</dt>
                    <dd>{product.dimensions}</dd>
                  </>
                )}
                {product.weight && (
                  <>
                    <dt className="text-stone-500">Weight</dt>
                    <dd>{product.weight}</dd>
                  </>
                )}
                {product.material && (
                  <>
                    <dt className="text-stone-500">Materials</dt>
                    <dd>{product.material}</dd>
                  </>
                )}
                <dt className="text-stone-500">Condition</dt>
                <dd className="capitalize">{product.condition.replace(/_/g, " ")}</dd>
                <dt className="text-stone-500">SKU</dt>
                <dd>{product.sku}</dd>
              </dl>
            </details>
            {(product.grading?.company || product.grading?.grade || product.grading?.certificationId || product.edition) && (
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                  Authenticity &amp; grading{" "}
                  <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  {product.grading?.company && (
                    <>
                      <dt className="text-stone-500">Grading company</dt>
                      <dd>{product.grading.company}</dd>
                    </>
                  )}
                  {product.grading?.grade && (
                    <>
                      <dt className="text-stone-500">Grade</dt>
                      <dd>{product.grading.grade}</dd>
                    </>
                  )}
                  {product.grading?.certificationId && (
                    <>
                      <dt className="text-stone-500">Certification</dt>
                      <dd>{product.grading.certificationId}</dd>
                    </>
                  )}
                  {product.edition?.size != null && (
                    <>
                      <dt className="text-stone-500">Edition size</dt>
                      <dd>{product.edition.size}</dd>
                    </>
                  )}
                  {product.edition?.number != null && (
                    <>
                      <dt className="text-stone-500">Edition number</dt>
                      <dd>{product.edition.number}</dd>
                    </>
                  )}
                  {product.edition?.rarity && (
                    <>
                      <dt className="text-stone-500">Rarity</dt>
                      <dd>{product.edition.rarity}</dd>
                    </>
                  )}
                </dl>
                <p className="mt-3 flex gap-2 text-xs text-stone-500">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Only verified authenticity fields are shown. Empty certificate fields mean the data has not been confirmed.
                </p>
              </details>
            )}
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Returns &amp; refunds{" "}
                <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Return unused items within {RETURN_WINDOW_DAYS} days of delivery where eligible. EU customers also have a
                statutory 14-day right of withdrawal. Graded and sealed collectibles may have additional condition
                requirements.{" "}
                <Link href="/returns" className="underline underline-offset-2">
                  Read the returns policy
                </Link>
                .
              </p>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                Product FAQ{" "}
                <span className="text-lg leading-none transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <ul className="mt-3 space-y-3 text-sm text-stone-600">
                <li>
                  <strong className="font-medium text-ink-900">Is the price definitive?</strong> Displayed prices use the
                  Reliquora price book for {market.currency}. Checkout charges the same currency shown here.
                </li>
                <li>
                  <strong className="font-medium text-ink-900">Can I insure shipping?</strong>{" "}
                  {product.shippingInsuranceAvailable
                    ? "Insurance options can be offered where the carrier supports them."
                    : "Insurance availability depends on the carrier and destination; ask support before ordering."}
                </li>
              </ul>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-page mt-24 pb-8">
          <h2 id="related-title" className="text-3xl">
            Related pieces
          </h2>
          <div className="mt-8">
            <ProductGrid>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} market={market} />
              ))}
            </ProductGrid>
          </div>
        </section>
      )}

      {!product.isDemo && (
        <JsonLd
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
            brand: { "@type": "Brand", name: product.brand || siteConfig.name },
            ...(product.material ? { material: product.material } : {}),
            ...(product.colour ? { color: product.colour } : {}),
            category: category.name,
            url,
            offers: {
              "@type": "Offer",
              url,
              price: (price.amount / 100).toFixed(2),
              priceCurrency: price.currency,
              availability: schemaAvailability[availability],
              itemCondition:
                product.condition === "new" || product.condition === "sealed"
                  ? "https://schema.org/NewCondition"
                  : "https://schema.org/UsedCondition",
              seller: { "@type": "Organization", name: siteConfig.name },
              shippingDetails: {
                "@type": "OfferShippingDetails",
                shippingRate: {
                  "@type": "MonetaryAmount",
                  value: (shipping.fee.amount / 100).toFixed(2),
                  currency: shipping.fee.currency,
                },
                shippingDestination: { "@type": "DefinedRegion", addressCountry: market.code },
                deliveryTime: {
                  "@type": "ShippingDeliveryTime",
                  handlingTime: {
                    "@type": "QuantitativeValue",
                    minValue: processing[0],
                    maxValue: processing[1],
                    unitCode: "DAY",
                  },
                  transitTime: {
                    "@type": "QuantitativeValue",
                    minValue: zone.deliveryDays[0],
                    maxValue: zone.deliveryDays[1],
                    unitCode: "DAY",
                  },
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
        />
      )}
    </>
  );
}
