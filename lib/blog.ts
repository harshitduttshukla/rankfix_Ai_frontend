import type { ComponentType } from "react";
import HowToWriteReport from "@/content/blog/how-to-write-a-technical-seo-audit-report";
import TechnicalSeoAuditReport from "@/content/blog/technical-seo-audit-report";
import { type BlogPostMeta, POST_META } from "./blog-posts";

export { fmtPostDate, postPath } from "./blog-posts";

export interface BlogPost extends BlogPostMeta {
  Body: ComponentType;
}

const BODIES: Record<string, ComponentType> = {
  "how-to-write-a-technical-seo-audit-report": HowToWriteReport,
  "technical-seo-audit-report": TechnicalSeoAuditReport,
};

/** Newest first, server side only (bodies included). */
export const POSTS: BlogPost[] = POST_META.map((m) => {
  const Body = BODIES[m.slug];
  if (!Body) throw new Error(`Blog post "${m.slug}" has no body in lib/blog.ts`);
  return { ...m, Body };
});

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);
