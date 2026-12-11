import type { Metadata } from "next";
import { ShopView } from "@/components/shop/shop-view";
import { getMarket } from "@/lib/market";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = (await searchParams).q;
  const term = typeof q === "string" ? q.slice(0, 80) : "";
  return {
    title: term ? `Search: ${term}` : "Search",
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const [market, sp] = await Promise.all([getMarket(), searchParams]);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 100);
  return (
    <div className="container-page pb-8 pt-10">
      <form action="/search" method="get" role="search" className="max-w-2xl">
        <label htmlFor="q" className="eyebrow">Search</label>
        <div className="mt-3 flex gap-2">
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Statue, graded card, sealed…" maxLength={100} className="field" />
          <button type="submit" className="btn btn-primary">Search</button>
        </div>
      </form>
      <h1 className="mt-10 text-3xl md:text-4xl">{q ? <>Results for &ldquo;{q}&rdquo;</> : "All products"}</h1>
      <ShopView market={market} searchParams={sp} basePath="/search" q={q} />
    </div>
  );
}
