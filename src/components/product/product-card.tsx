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
  return (
    <article className="group relative">
      <Link href={`/products/${product.slug}`} className="block" aria-label={product.name}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-sand-100">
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
            {product.localOnly && <span className="rounded-full bg-ink-900 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide text-sand-50">Sample, not for sale</span>}
            {soldOut && !product.localOnly && <span className="rounded-full bg-ink-900 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide text-sand-50">Sold out</span>}
            {!soldOut && product.isNew && <span className="rounded-full bg-sand-50/90 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide">New</span>}
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3">
        <WishlistButton productId={product.id} productName={product.name} />
      </div>
      <div className="mt-3.5 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h3 className="font-sans text-[0.95rem] font-normal tracking-normal text-ink-900">
            <Link href={`/products/${product.slug}`} className="link-underline">{product.name}</Link>
          </h3>
          <p className="mt-0.5 text-xs text-stone-500">{[product.brand, product.colour, product.material].filter(Boolean).join(" · ")}</p>
        </div>
        <Price money={priceFor(product, market.currency)} locale={market.locale} className="shrink-0 text-sm sm:text-[0.95rem]" />
      </div>
    </article>
  );
}

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">{children}</div>;
}
