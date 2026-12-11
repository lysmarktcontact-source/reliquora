import { count } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";
import { getAllProducts } from "@/lib/catalog";
import { getDb, schema } from "@/lib/db";

export default async function OverviewPage() {
  await requireAdmin();
  const products = getAllProducts();
  const lowStock = products.filter((p) => p.stock <= 2).sort((a, b) => a.stock - b.stock);
  const demo = products.filter((p) => p.isDemo).length;
  const db = await getDb();
  const orders = db ? (await db.select({ value: count() }).from(schema.orders))[0].value : "Unavailable";
  const metrics = [
    ["Orders", orders], ["Catalogue products", products.length],
    ["Demo listings", demo], ["Real listings", products.length - demo], ["Low stock", lowStock.length],
  ] as const;
  return (
    <>
      <h1 className="text-4xl">Store overview</h1>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map(([label, value]) => (
          <div key={label} className="border border-sand-300 bg-sand-50 p-5">
            <dt className="text-sm text-stone-600">{label}</dt>
            <dd className="mt-2 font-display text-3xl">{value}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="text-2xl">Low-stock alerts</h2>
        <p className="my-2 text-sm text-stone-600">Catalogue listings with two units or fewer, including demo inventory.</p>
        {lowStock.length ? <ul className="divide-y divide-sand-200">
          {lowStock.map((p) => <li key={p.id} className="flex items-baseline justify-between gap-4 py-3">
            <span>{p.name} <small className="text-stone-600">({p.isDemo ? "Demo" : "Real"})</small></span>
            <span className="shrink-0">{p.stock} left</span>
          </li>)}
        </ul> : <p>No low-stock listings.</p>}
      </section>
    </>
  );
}
