import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ShopView } from "@/components/shop/shop-view";
import { getMarket } from "@/lib/market";

export const metadata: Metadata = {
  title: "Shop collectibles",
  description:
    "Browse premium anime resin statues, limited collectibles, graded Pokémon cards and sealed products at Reliquora.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const [market, sp] = await Promise.all([getMarket(), searchParams]);
  return (
    <div className="container-page pb-8 pt-8">
      <Breadcrumbs items={[{ name: "Shop", href: "/shop" }]} />
      <header className="mt-6 max-w-2xl">
        <h1 className="text-4xl md:text-5xl">Shop</h1>
        <p className="mt-3 text-stone-600">
          High-ticket collectibles across resin statues, limited editions, graded cards and sealed products. Empty categories stay hidden automatically.
        </p>
      </header>
      <ShopView market={market} searchParams={sp} basePath="/shop" />
    </div>
  );
}
