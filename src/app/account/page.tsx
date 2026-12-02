import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { resolveCountry } from "@/config/markets";
import { getCurrentUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";
import { formatMoney } from "@/lib/pricing";
import type { CurrencyCode } from "@/config/markets";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

const statusLabel: Record<string, string> = {
  paid: "Paid — preparing",
  fulfilled: "Shipped",
  refunded: "Refunded",
  cancelled: "Cancelled",
  pending_payment: "Awaiting payment",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login");
  const orders = await getOrdersForUser(user.id, user.email);

  return (
    <div className="container-page max-w-4xl py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your account</p>
          <h1 className="mt-3 text-4xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-stone-600">{user.email}</p>
        </div>
        <form action={logout}><button type="submit" className="btn btn-secondary min-h-10 px-5">Sign out</button></form>
      </div>

      <section aria-labelledby="orders-title" className="mt-12">
        <h2 id="orders-title" className="text-2xl">Orders</h2>
        {orders.length === 0 ? (
          <div className="mt-6 rounded-sm border border-dashed border-sand-300 px-6 py-12 text-center">
            <p className="text-stone-600">You haven&apos;t placed any orders yet.</p>
            <Link href="/shop" className="btn btn-primary mt-5">Start shopping</Link>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-sand-200 border-y border-sand-200">
            {orders.map((o) => {
              const locale = resolveCountry(o.country).locale;
              return (
                <li key={o.id} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="font-medium">{o.reference}</p>
                    <p className="text-sm text-stone-500">{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(o.createdAt)}</p>
                  </div>
                  <p className="mt-1 text-sm">{statusLabel[o.status]} · {formatMoney({ amount: o.total, currency: o.currency as CurrencyCode }, locale)}</p>
                  <p className="mt-1 text-sm text-stone-500">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-2">
        <Link href="/wishlist" className="rounded-sm border border-sand-200 p-5 hover:border-ink-900">
          <p className="font-medium">Wishlist</p>
          <p className="mt-1 text-sm text-stone-500">Pieces you&apos;ve saved on this device.</p>
        </Link>
        <Link href="/contact" className="rounded-sm border border-sand-200 p-5 hover:border-ink-900">
          <p className="font-medium">Need help?</p>
          <p className="mt-1 text-sm text-stone-500">Questions about an order, returns or delivery.</p>
        </Link>
      </section>
    </div>
  );
}
