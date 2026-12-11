import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};

const links = [
  ["Overview", "/admin"], ["Products", "/admin/products"], ["Orders", "/admin/orders"],
  ["Profit", "/admin/profit"], ["Suppliers", "/admin/suppliers"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="border-b border-gold-500 bg-ink-900 text-sand-50">
        <div className="container-page flex flex-wrap items-center justify-between gap-5 py-5">
          <Link href="/admin" className="font-display text-2xl">Reliquora <span className="ml-1 font-sans text-xs uppercase tracking-widest text-gold-400">Admin</span></Link>
          <nav aria-label="Administration" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {links.map(([label, href]) => <Link key={href} href={href} className="hover:text-gold-400">{label}</Link>)}
          </nav>
        </div>
      </header>
      <div className="container-page space-y-6 py-10">{children}</div>
    </>
  );
}
