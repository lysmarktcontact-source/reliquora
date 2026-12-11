import { requireAdmin } from "@/lib/admin";
import { getAllProducts } from "@/lib/catalog";

export default async function ProductsPage() {
  await requireAdmin();
  const products = getAllProducts();
  return (
    <>
      <h1 className="text-4xl">Products</h1>
      <p className="max-w-3xl text-stone-600">The database schema is prepared for product CRUD. The storefront currently reads its catalogue from <code>src/data/demo-products.ts</code>; this view is read-only.</p>
      {products.length ? <div className="overflow-x-auto prose-page">
        <table>
          <caption className="sr-only">Catalogue inventory</caption>
          <thead><tr>{["Product", "SKU", "Listing", "Status", "Availability", "Stock"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{products.map((p) => <tr key={p.id}>
            <th scope="row">{p.name}</th><td>{p.sku}</td><td>{p.isDemo ? "Demo" : "Real"}</td>
            <td><span className="border border-sand-300 bg-sand-100 px-2 py-1 text-xs uppercase">{p.status ?? "Static"}</span></td>
            <td className="capitalize">{p.availability.replaceAll("_", " ")}</td><td>{p.stock}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p>No catalogue products.</p>}
    </>
  );
}
