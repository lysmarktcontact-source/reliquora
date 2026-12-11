import "server-only";
import { HANDLING_DAYS, type Country } from "@/config/markets";
import { siteConfig } from "@/config/site";
import type { Product } from "@/data/types";
import { getAllProducts, getCategory, isPurchasable } from "./catalog";
import { feedPrice, priceFor, shippingFor } from "./pricing";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** Feed images: larger JPEGs on the image CDN (Merchant Center recommends ≥ 800 px). */
function feedImage(src: string) {
  if (!src.startsWith("http")) return `${siteConfig.url}${src}`;
  const u = new URL(src);
  if (u.hostname === "images.unsplash.com") {
    u.searchParams.set("fm", "jpg");
    u.searchParams.delete("auto");
  }
  return u.toString();
}

function item(p: Product, country: Country): string {
  const price = priceFor(p, country.currency);
  const shipping = shippingFor(country, price.amount);
  const link = `${siteConfig.url}/products/${p.slug}?country=${country.code}`;
  const availability = isPurchasable(p) ? (p.availability === "preorder" ? "preorder" : "in_stock") : "out_of_stock";
  const [main, ...extra] = p.images;
  const tags: [string, string | undefined][] = [
    ["g:id", p.id],
    ["g:title", p.name],
    ["g:description", [p.summary, ...p.description].join(" ")],
    ["g:link", link],
    ["g:image_link", feedImage(main.src)],
    ["g:availability", availability],
    ["g:price", feedPrice(price)],
    ["g:condition", p.condition === "new" || p.condition === "sealed" ? "new" : "used"],
    ["g:brand", p.brand || siteConfig.name],
    ["g:gtin", p.gtin],
    ["g:mpn", p.mpn],
    // Without a real GTIN/MPN we must declare that no identifier exists — never invent one.
    ["g:identifier_exists", p.gtin || p.mpn ? undefined : "no"],
    ["g:google_product_category", p.googleProductCategory],
    ["g:product_type", `Collectibles > ${getCategory(p.category)?.name ?? p.category}`],
    ["g:material", p.material],
    ["g:color", p.colour],
    ["g:custom_label_0", p.franchise],
    ["g:custom_label_1", p.grading?.company && p.grading?.grade ? `${p.grading.company} ${p.grading.grade}` : undefined],
    ["g:item_group_id", undefined],
  ];
  const body = tags
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `      <${k}>${esc(v!)}</${k}>`)
    .concat(extra.slice(0, 10).map((i) => `      <g:additional_image_link>${esc(feedImage(i.src))}</g:additional_image_link>`))
    .concat([
      `      <g:shipping>`,
      `        <g:country>${country.code}</g:country>`,
      `        <g:service>Standard</g:service>`,
      `        <g:price>${feedPrice(shipping.fee)}</g:price>`,
      `        <g:min_handling_time>${HANDLING_DAYS[0]}</g:min_handling_time>`,
      `        <g:max_handling_time>${HANDLING_DAYS[1]}</g:max_handling_time>`,
      `        <g:min_transit_time>${shipping.deliveryDays[0]}</g:min_transit_time>`,
      `        <g:max_transit_time>${shipping.deliveryDays[1]}</g:max_transit_time>`,
      `      </g:shipping>`,
    ]);
  return `    <item>\n${body.join("\n")}\n    </item>`;
}

/**
 * Google Merchant Center RSS 2.0 feed for one target country. Prices use the same
 * price book as the storefront and checkout, so the feed always matches the landing page.
 */
export function buildMerchantFeed(country: Country, { includeDemo }: { includeDemo: boolean }): { xml: string; count: number } {
  const products = getAllProducts().filter((p) => !p.localOnly && (includeDemo || !p.isDemo));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${esc(siteConfig.name)} — ${esc(country.name)} (${country.currency})</title>
    <link>${esc(siteConfig.url)}</link>
    <description>${esc(siteConfig.description)}</description>
${products.map((p) => item(p, country)).join("\n")}
  </channel>
</rss>
`;
  return { xml, count: products.length };
}
