import { requireAdmin } from "@/lib/admin";

export default async function SuppliersPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-4xl">Suppliers</h1>
      <p className="text-stone-600">No supplier integration is connected.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3 border border-sand-300 p-6">
          <h2 className="text-2xl">Manual import</h2>
          <p>Prepare a CSV with a header row or a JSON array containing <code>sku</code>, <code>name</code>, <code>category</code>, <code>priceEur</code> (euro cents), and <code>stock</code> (units).</p>
          <p className="text-stone-600">The import module validates records without saving or publishing them. Upload and catalogue review are not connected yet.</p>
        </section>
        <section className="space-y-3 border border-sand-300 p-6">
          <h2 className="text-2xl">Authorized APIs</h2>
          <p>A future connector can map an authorized supplier feed into the same staging fields. It requires the supplier&apos;s documented API and permission to use its inventory.</p>
        </section>
      </div>
    </>
  );
}
