import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getAllProducts, getCategories } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const now = new Date();
  const staticPages = ["", "/shop", "/about", "/contact", "/shipping", "/returns", "/privacy", "/terms", "/cookies", "/legal-notice"];
  return [
    ...staticPages.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : p === "/shop" ? 0.9 : 0.4 })),
    ...getCategories().map((c) => ({ url: `${base}/shop/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...getAllProducts().map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7,
      images: p.images.map((i) => i.src),
    })),
  ];
}
