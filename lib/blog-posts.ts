/** Post metadata only, no bodies, so client components (header, landing) can import it without bundling the posts. */

export interface BlogPostMeta {
  slug: string;
  /** H1 on the page. */
  title: string;
  /** <title> and social title; keep under ~60 characters. */
  seoTitle: string;
  /** Meta description; ~150 characters. */
  description: string;
  /** ISO dates. */
  published: string;
  updated: string;
  readMinutes: number;
  keywords: string[];
}

/** Newest first. Adding a post here (and its body in lib/blog.ts) adds it to /blog, the landing page, the sitemap and the post route. */
export const POST_META: BlogPostMeta[] = [
  {
    slug: "how-to-write-a-technical-seo-audit-report",
    title: "How to write a technical SEO auditing report that gets acted on",
    seoTitle: "How to Write a Technical SEO Auditing Report (Template)",
    description:
      "A step-by-step process for writing a technical SEO auditing report clients approve and developers can fix, with a finding template and a full report outline.",
    published: "2026-12-23",
    updated: "2026-12-23",
    readMinutes: 7,
    keywords: ["technical seo auditing report", "technical seo audit report template", "how to write an seo audit report"],
  },
  {
    slug: "technical-seo-audit-report",
    title: "Technical SEO audit report: what it should include, with an example",
    seoTitle: "Technical SEO Audit Report: What It Should Include",
    description:
      "What a technical SEO audit report should include: crawling, indexing, speed, mobile, security and a prioritised fix list. With an example and a free report.",
    published: "2026-12-23",
    updated: "2026-12-23",
    readMinutes: 8,
    keywords: ["technical seo audit report", "technical seo report", "seo audit report example"],
  },
];

export const postPath = (slug: string) => `/blog/${slug}`;

export const fmtPostDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
