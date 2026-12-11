import { desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";
import { getDb, schema } from "@/lib/db";

export default async function OrdersPage() {
  await requireAdmin();
  const db = await getDb();
  const { reference, status, createdAt, currency, total } = schema.orders;
  const orders = db ? await db.select({ reference, status, createdAt, currency, total })
    .from(schema.orders).orderBy(desc(createdAt), desc(reference)) : [];
  return (
    <>
      <h1 className="text-4xl">Orders</h1>
      {orders.length ? <div className="overflow-x-auto prose-page">
        <table>
          <caption className="sr-only">Orders, newest first</caption>
          <thead><tr>{["Reference", "Placed (UTC)", "Status", "Total"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{orders.map((order) => <tr key={order.reference}>
            <th scope="row">{order.reference}</th><td>{order.createdAt.toISOString().slice(0, 10)}</td>
            <td className="capitalize">{order.status.replaceAll("_", " ")}</td>
            <td>{new Intl.NumberFormat("en-GB", { style: "currency", currency: order.currency }).format(order.total / 100)}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="border border-sand-300 p-5">{db ? "No orders have been placed." : "Order data is unavailable because the database is not connected."}</p>}
    </>
  );
}
