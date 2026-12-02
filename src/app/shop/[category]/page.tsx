import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ShopView } from "@/components/shop/shop-view";
import { getCategories, getCategory } from "@/lib/catalog";
import { getMarket } from "@/lib/market";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return {};
  return {
    title: c.name,
    description: c.description,
    alternates: { canonical: `/shop/${c.slug}` },
    openGraph: { images: [{ url: c.image.src, alt: c.image.alt }] },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/shop/[category]">) {
  const [{ category }, sp, market] = await Promise.all([params, searchParams, getMarket()]);
  const c = getCategory(category);
  if (!c) notFound();
  return (
    <div className="container-page pb-8 pt-8">
      <Breadcrumbs items={[{ name: "Shop", href: "/shop" }, { name: c.name, href: `/shop/${c.slug}` }]} />
      <header className="mt-6 max-w-2xl">
        <h1 className="text-4xl md:text-5xl">{c.name}</h1>
        <p className="mt-3 text-stone-600">{c.description}</p>
      </header>
      <ShopView market={market} searchParams={sp} category={c.slug} basePath={`/shop/${c.slug}`} />
    </div>
  );
}
