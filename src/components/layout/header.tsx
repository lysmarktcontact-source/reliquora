"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cartCount, useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/use-hydrated";
import { Logo } from "../ui/logo";
import { MarketSwitcher } from "./market-switcher";
import { SearchButton } from "./search-overlay";

export interface NavLink {
  href: string;
  label: string;
}

export function Header({ nav }: { nav: NavLink[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.items));
  const openCart = useCart((s) => s.openDrawer);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <>
    <header className={`sticky top-0 z-40 border-b transition-colors duration-300 ${scrolled || menuOpen ? "border-sand-200 bg-ivory-50/95 backdrop-blur-md" : "border-sand-200/40 bg-ivory-50/90 backdrop-blur-sm"}`}>
      <div className="container-page grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[4.5rem]">
        <div className="flex items-center gap-1">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60 lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-7 text-[0.84rem]">
              {nav.map((l) => {
                const active = pathname === l.href || (l.href !== "/shop" && pathname.startsWith(l.href));
                return (
                  <li key={l.href}>
                    <Link href={l.href} className={`link-underline py-1 ${active ? "bg-[length:100%_1px]" : ""}`} aria-current={active ? "page" : undefined}>
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <Link href="/" aria-label={`${siteConfig.name} — home`} className="justify-self-center text-ink-900">
          <Logo />
        </Link>

        <div className="flex items-center justify-end gap-0.5">
          <div className="hidden md:block"><MarketSwitcher /></div>
          <SearchButton />
          <Link href="/account" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60 sm:grid" aria-label="Account">
            <User className="h-[1.15rem] w-[1.15rem]" />
          </Link>
          <Link href="/wishlist" className="hidden h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60 sm:grid" aria-label="Wishlist">
            <Heart className="h-[1.15rem] w-[1.15rem]" />
          </Link>
          <button type="button" onClick={openCart} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60" aria-label={`Open cart${hydrated && count ? `, ${count} items` : ""}`}>
            <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
            {hydrated && count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-[1.05rem] min-w-[1.05rem] place-items-center rounded-full bg-ink-900 px-1 text-[0.62rem] font-semibold text-sand-50">{count}</span>
            )}
          </button>
        </div>
      </div>

    </header>
      {menuOpen && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex animate-fade-in flex-col overflow-y-auto bg-sand-50 lg:hidden">
          <div className="container-page flex h-16 shrink-0 items-center justify-between border-b border-sand-200">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sand-200/60" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <Link href="/" aria-label={`${siteConfig.name} — home`}><Logo /></Link>
            <span className="w-10" aria-hidden="true" />
          </div>
          <nav aria-label="Mobile" className="container-page py-8">
            <ul className="space-y-1">
              {nav.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-2.5 font-display text-3xl">{l.label}</Link>
                </li>
              ))}
            </ul>
            <ul className="mt-8 space-y-4 border-t border-sand-200 pt-8 text-sm">
              <li><Link href="/account" className="flex items-center gap-3"><User className="h-4 w-4" /> Account</Link></li>
              <li><Link href="/wishlist" className="flex items-center gap-3"><Heart className="h-4 w-4" /> Wishlist</Link></li>
              <li><Link href="/contact">Help &amp; contact</Link></li>
            </ul>
            <div className="mt-8"><MarketSwitcher variant="footer" /></div>
          </nav>
        </div>
      )}
    </>
  );
}
