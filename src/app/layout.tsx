import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { publicIntegrations, hasNonEssentialTracking } from "@/config/integrations";
import { siteConfig, hasBusinessAddress } from "@/config/site";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Analytics } from "@/components/consent/analytics";
import { CookieBanner } from "@/components/consent/cookie-banner";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { MarketProvider } from "@/components/market-context";
import { JsonLd } from "@/components/ui/json-ld";
import { getCategories } from "@/lib/catalog";
import { getMarket } from "@/lib/market";
import { getCheckoutAvailability } from "@/lib/stripe";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin", "latin-ext"], display: "swap", axes: ["opsz", "SOFT"] });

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
  themeColor: "#fbf9f5",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const market = await getMarket();
  const nav = [
    { href: "/shop", label: "Shop all" },
    ...getCategories().map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
    { href: "/about", label: "Our story" },
  ];
  const tracking = hasNonEssentialTracking();
  const checkout = getCheckoutAvailability();

  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[100] rounded bg-ink-900 px-4 py-2 text-sand-50 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <MarketProvider value={{ country: market.code, countryName: market.name, currency: market.currency, locale: market.locale, tax: market.tax }}>
          <DemoBanner />
          <Header nav={nav} />
          <main id="main" className="flex-1">{children}</main>
          <Footer showCookieSettings={tracking} paymentsEnabled={checkout.enabled} />
          <CartDrawer />
          {tracking && (
            <>
              <CookieBanner analyticsAvailable={Boolean(publicIntegrations.gaMeasurementId)} marketingAvailable={Boolean(publicIntegrations.googleAdsId)} />
              <Analytics gaId={publicIntegrations.gaMeasurementId} adsId={publicIntegrations.googleAdsId} />
            </>
          )}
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
              availableLanguage: ["English"],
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
