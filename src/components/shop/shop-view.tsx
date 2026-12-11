import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import type { Country } from "@/config/markets";
import type { CategorySlug } from "@/data/types";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
import {
  getCategories,
  getConditions,
  getFranchises,
  getManufacturers,
  queryProducts,
  sortOptions,
  type SortValue,
} from "@/lib/catalog";
import { convertFromEur, formatMoney } from "@/lib/pricing";
import { AutoSubmitForm } from "./auto-submit-form";

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const all = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** EUR price bands for high-ticket collectibles, converted to the shopper's currency. */
const PRICE_BANDS_EUR: [number, number | null][] = [
  [0, 40000],
  [40000, 70000],
  [70000, 100000],
  [100000, null],
];

export function ShopView({
  market,
  searchParams,
  category,
  basePath,
  q,
}: {
  market: Country;
  searchParams: RawSearchParams;
  category?: CategorySlug;
  basePath: string;
  q?: string;
}) {
  const sortParam = first(searchParams.sort);
  const sort = (sortOptions.some((o) => o.value === sortParam) ? sortParam : "featured") as SortValue;
  const franchises = all(searchParams.franchise).slice(0, 10);
  const conditions = all(searchParams.condition).slice(0, 10);
  const manufacturers = all(searchParams.manufacturer).slice(0, 10);
  const inStockOnly = first(searchParams.stock) === "1";
  const band = Number(first(searchParams.price));
  const bandDef = Number.isInteger(band) ? PRICE_BANDS_EUR[band] : undefined;
  const minPrice = bandDef ? convertFromEur(bandDef[0], market.currency) : undefined;
  const maxPrice = bandDef && bandDef[1] !== null ? convertFromEur(bandDef[1], market.currency) : undefined;

  const products = queryProducts({
    category,
    q,
    franchises,
    conditions,
    manufacturers,
    inStockOnly,
    minPrice,
    maxPrice,
    sort,
    currency: market.currency,
  });
  const allFranchises = getFranchises(category);
  const allConditions = getConditions(category);
  const allManufacturers = getManufacturers(category);
  const fmt = (eur: number) =>
    formatMoney({ amount: convertFromEur(eur, market.currency), currency: market.currency }, market.locale);
  const filtersActive =
    franchises.length > 0 || conditions.length > 0 || manufacturers.length > 0 || inStockOnly || bandDef !== undefined;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <AutoSubmitForm action={basePath} className="group/form">
        {q !== undefined && <input type="hidden" name="q" value={q} />}
        <details className="filters-disclosure border border-sand-200 lg:border-0">
          <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-medium lg:hidden">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filter &amp; sort
          </summary>
          <div className="space-y-8 px-4 pb-5 lg:px-0 lg:pb-0">
            <div>
              <label htmlFor="sort" className="eyebrow block">
                Sort by
              </label>
              <select id="sort" name="sort" defaultValue={sort} className="field mt-3 min-h-11 py-2 text-sm">
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {!category && !q && (
              <nav aria-label="Categories">
                <p className="eyebrow">Category</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {getCategories().map((c) => (
                    <li key={c.slug}>
                      <Link href={`/shop/${c.slug}`} className="link-underline">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            {allFranchises.length > 0 && (
              <fieldset>
                <legend className="eyebrow">Franchise</legend>
                <div className="mt-3 space-y-2.5">
                  {allFranchises.map((m) => (
                    <label key={m} className="flex cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        name="franchise"
                        value={m}
                        defaultChecked={franchises.includes(m)}
                        className="h-4 w-4 accent-ink-900"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {allConditions.length > 0 && (
              <fieldset>
                <legend className="eyebrow">Condition</legend>
                <div className="mt-3 space-y-2.5">
                  {allConditions.map((m) => (
                    <label key={m} className="flex cursor-pointer items-center gap-3 text-sm capitalize">
                      <input
                        type="checkbox"
                        name="condition"
                        value={m}
                        defaultChecked={conditions.includes(m)}
                        className="h-4 w-4 accent-ink-900"
                      />
                      {m.replace(/_/g, " ")}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {allManufacturers.length > 0 && (
              <fieldset>
                <legend className="eyebrow">Manufacturer</legend>
                <div className="mt-3 space-y-2.5">
                  {allManufacturers.map((m) => (
                    <label key={m} className="flex cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        name="manufacturer"
                        value={m}
                        defaultChecked={manufacturers.includes(m)}
                        className="h-4 w-4 accent-ink-900"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset>
              <legend className="eyebrow">Price</legend>
              <div className="mt-3 space-y-2.5">
                <label className="flex cursor-pointer items-center gap-3 text-sm">
                  <input type="radio" name="price" value="" defaultChecked={bandDef === undefined} className="h-4 w-4 accent-ink-900" />
                  Any price
                </label>
                {PRICE_BANDS_EUR.map(([lo, hi], i) => (
                  <label key={i} className="flex cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="radio"
                      name="price"
                      value={i}
                      defaultChecked={band === i && bandDef !== undefined}
                      className="h-4 w-4 accent-ink-900"
                    />
                    {hi === null ? `${fmt(lo)} and above` : lo === 0 ? `Under ${fmt(hi)}` : `${fmt(lo)} – ${fmt(hi)}`}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" name="stock" value="1" defaultChecked={inStockOnly} className="h-4 w-4 accent-ink-900" />
              Available only
            </label>

            <div className="flex items-center gap-4">
              <noscript>
                <button type="submit" className="btn btn-primary min-h-10 px-5">
                  Apply
                </button>
              </noscript>
              {filtersActive && (
                <Link
                  href={q !== undefined ? `${basePath}?q=${encodeURIComponent(q)}` : basePath}
                  className="text-sm underline underline-offset-2"
                >
                  Clear filters
                </Link>
              )}
            </div>
          </div>
        </details>
      </AutoSubmitForm>

      <div>
        <p className="mb-6 text-sm text-stone-500" aria-live="polite">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
        {products.length > 0 ? (
          <ProductGrid>
            {products.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                market={market}
                priority={i < 4}
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 50vw"
              />
            ))}
          </ProductGrid>
        ) : (
          <div className="border border-dashed border-sand-300 px-6 py-16 text-center">
            <p className="font-display text-2xl">Nothing matches — yet</p>
            <p className="mt-2 text-sm text-stone-500">Try removing a filter or searching for something else.</p>
            <Link href={basePath === "/search" ? "/shop" : basePath} className="btn btn-secondary mt-6">
              {basePath === "/search" ? "Browse all products" : "Clear filters"}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
