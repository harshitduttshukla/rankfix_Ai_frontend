import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Served at /robots.txt. Signed-in screens, the API and per-visitor free-audit reports are kept out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/websites", "/audit", "/optimization", "/settings", "/free-audit/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
