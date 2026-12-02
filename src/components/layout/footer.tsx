import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { CookieSettingsLink } from "../consent/cookie-settings-link";
import { Logo } from "../ui/logo";
import { MarketSwitcher } from "./market-switcher";

export function Footer({ showCookieSettings, paymentsEnabled }: { showCookieSettings: boolean; paymentsEnabled: boolean }) {
  const categories = getCategories();
  const columns = [
    {
      title: "Shop",
      links: [{ href: "/shop", label: "All products" }, ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: c.name }))],
    },
    {
      title: "Help",
      links: [
        { href: "/contact", label: "Contact us" },
        { href: "/shipping", label: "Shipping & delivery" },
        { href: "/returns", label: "Returns & refunds" },
        { href: "/account", label: "Your account" },
      ],
    },
    {
      title: "About",
      links: [
        { href: "/about", label: "Our story" },
        { href: "/legal-notice", label: "Legal notice" },
        { href: "/terms", label: "Terms & conditions" },
        { href: "/privacy", label: "Privacy policy" },
        { href: "/cookies", label: "Cookie policy" },
      ],
    },
  ];

  return (
    <footer className="mt-24 border-t border-sand-200 bg-sand-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-600">{siteConfig.tagline}. Designed for slow mornings and long dinners.</p>
          <p className="mt-6 text-sm">
            <a href={`mailto:${siteConfig.contact.email}`} className="link-underline">{siteConfig.contact.email}</a>
          </p>
          <div className="mt-6"><MarketSwitcher variant="footer" /></div>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="md:col-span-2 md:col-start-auto">
            <h2 className="eyebrow font-sans">{col.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="link-underline text-ink-800">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-sand-200">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-stone-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.business.legalName || siteConfig.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {paymentsEnabled && <span>Payments processed securely by Stripe</span>}
            {showCookieSettings && <CookieSettingsLink className="hover:text-ink-900" />}
          </div>
        </div>
      </div>
    </footer>
  );
}
