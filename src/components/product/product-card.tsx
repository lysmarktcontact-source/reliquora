import Image from "next/image";
import Link from "next/link";
import type { Country } from "@/config/markets";
import type { Product } from "@/data/types";
import { isPurchasableProduct } from "@/lib/product-utils";
import { priceFor } from "@/lib/pricing";
import { Price } from "./price";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  market,
  priority = false,
  sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw",
}: {
  product: Product;
  market: Country;
  priority?: boolean;
  sizes?: string;
}) {
  const [primary, secondary] = product.images;
  const soldOut = !isPurchasableProduct(product);
  const gradeLabel =
    product.grading?.company && product.grading?.grade
      ? `${product.grading.company} ${product.grading.grade}`
      : product.condition === "graded"
        ? "Graded"
        : null;

  return (
    <article className="group relative">
      <Link href={`/products/${product.slug}`} className="block" aria-label={product.name}>
        <div className="relative aspect-[3/4] overflow-hidden bg-ivory-100">
          <Image
            src={primary.src}
            alt={primary.alt}
            fill
            sizes={sizes}
            priority={priority}
            className={`${product.localOnly ? "bg-white object-contain" : "object-cover"} transition duration-[1200ms] ease-[var(--ease-calm)] group-hover:scale-[1.03] ${secondary ? "group-hover:opacity-0" : ""} ${soldOut && !product.localOnly ? "opacity-80" : ""}`}
          />
          {secondary && (
            <Image
              src={secondary.src}
              alt=""
              fill
              sizes={sizes}
              className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
            />
          )}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.isDemo && (
              <span className="bg-charcoal-900 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ivory-50">
                Demo
              </span>
            )}
            {soldOut && !product.localOnly && (
              <span className="bg-charcoal-900 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ivory-50">
                Sold out
              </span>
            )}
            {!soldOut && product.availability === "preorder" && (
              <span className="bg-gold-500 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-charcoal-900">
                Pre-order
              </span>
            )}
            {!soldOut && product.isNew && !product.isDemo && (
              <span className="bg-ivory-50/90 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em]">
                New
              </span>
            )}
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3">
        <WishlistButton productId={product.id} productName={product.name} />
      </div>
      <div className="mt-3.5 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-stone-500">
            {[product.franchise, gradeLabel].filter(Boolean).join(" · ")}
          </p>
          <h3 className="mt-1 font-sans text-[0.95rem] font-normal tracking-normal text-ink-900">
            <Link href={`/products/${product.slug}`} className="link-underline">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-xs capitalize text-stone-500">
            {[product.condition.replace(/_/g, " "), product.availability.replace(/_/g, " ")].join(" · ")}
          </p>
        </div>
        <Price money={priceFor(product, market.currency)} locale={market.locale} className="shrink-0 text-sm sm:text-[0.95rem]" />
      </div>
    </article>
  );
}

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">{children}</div>;
}
