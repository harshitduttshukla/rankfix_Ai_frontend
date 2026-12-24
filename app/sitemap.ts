import type { MetadataRoute } from "next";
import { POST_META, postPath } from "@/lib/blog-posts";
import { absoluteUrl } from "@/lib/site";

/** Served at /sitemap.xml. Public marketing pages only; app screens and free-audit reports stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = POST_META.reduce((d, p) => (p.updated > d ? p.updated : d), "2026-12-23");
  return [
    { url: absoluteUrl("/"), lastModified: newest, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/blog"), lastModified: newest, changeFrequency: "weekly", priority: 0.7 },
    ...["/terms", "/privacy", "/refund-policy", "/cancellation-policy", "/digital-delivery", "/contact"].map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    ...POST_META.map((p) => ({
      url: absoluteUrl(postPath(p.slug)),
      lastModified: p.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
