import { getCountry } from "@/config/markets";
import { buildMerchantFeed } from "@/lib/merchant-feed";

/**
 * Google Merchant Center product feed, one per target country:
 *   /feeds/google/de.xml  (EUR)   /feeds/google/se.xml  (SEK)   /feeds/google/gb.xml  (GBP) …
 * Catalogue products (including the current demonstration set) are included by default.
 * Set FEED_INCLUDE_DEMO=false once real inventory replaces the demo catalogue.
 */
export async function GET(_req: Request, ctx: RouteContext<"/feeds/google/[file]">) {
  const { file } = await ctx.params;
  const match = /^([a-z]{2})\.xml$/i.exec(file);
  const country = match ? getCountry(match[1]) : undefined;
  if (!country) return new Response("Unknown feed. Use /feeds/google/<country>.xml, e.g. /feeds/google/de.xml", { status: 404 });

  const { xml, count } = buildMerchantFeed(country, {
    includeDemo: process.env.FEED_INCLUDE_DEMO !== "false",
  });
  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      "x-feed-items": String(count),
    },
  });
}
