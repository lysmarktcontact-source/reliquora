import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { publicIntegrations, hasNonEssentialTracking } from "@/config/integrations";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Analytics } from "@/components/consent/analytics";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { StorefrontOnly } from "@/components/layout/storefront-only";
import { MarketProvider } from "@/components/market-context";
import { JsonLd } from "@/components/ui/json-ld";
import { getCategories } from "@/lib/catalog";
import { getMarket } from "@/lib/market";
import { getCheckoutAvailability } from "@/lib/stripe";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin", "latin-ext"], display: "swap" });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  verification: publicIntegrations.googleSiteVerification ? { google: publicIntegrations.googleSiteVerification } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#11100f",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const market = await getMarket();
  const nav = [
    { href: "/shop", label: "Shop" },
    ...getCategories()
      .slice(0, 4)
      .map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    { href: "/about", label: "Our story" },
  ];
  const tracking = hasNonEssentialTracking();
  const checkout = getCheckoutAvailability();

  return (
    <html lang="en" className={`${outfit.variable} ${cormorant.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[100] bg-ink-900 px-4 py-2 text-sand-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <MarketProvider value={{ country: market.code, countryName: market.name, currency: market.currency, locale: market.locale, tax: market.tax }}>
          <StorefrontOnly>
            <DemoBanner />
            <Header nav={nav} />
          </StorefrontOnly>
          <main id="main" className="flex-1">{children}</main>
          <StorefrontOnly>
            <Footer showCookieSettings={tracking} paymentsEnabled={checkout.enabled} />
            <CartDrawer />
            {tracking && (
              <>
                <CookieBanner analyticsAvailable={Boolean(publicIntegrations.gaMeasurementId)} marketingAvailable={Boolean(publicIntegrations.googleAdsId)} />
                <Analytics gaId={publicIntegrations.gaMeasurementId} adsId={publicIntegrations.googleAdsId} />
              </>
            )}
          </StorefrontOnly>
        </MarketProvider>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            name: siteConfig.business.legalName || siteConfig.name,
            url: siteConfig.url,
            logo: `${siteConfig.url}/icon.svg`,
            email: siteConfig.contact.email,
            ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
            ...(hasBusinessAddress()
              ? {
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: siteConfig.business.streetAddress,
                    postalCode: siteConfig.business.postalCode,
                    addressLocality: siteConfig.business.city,
                    addressCountry: siteConfig.business.country,
                  },
                  ...(siteConfig.business.vatId ? { vatID: siteConfig.business.vatId } : {}),
                }
              : {}),
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer support",
              email: siteConfig.contact.email,
              availableLanguage: ["English", "French", "German", "Spanish"],
            },
          }}
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteConfig.name,
            url: siteConfig.url,
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${siteConfig.url}/search?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          }}
        />
      </body>
    </html>
  );
}
