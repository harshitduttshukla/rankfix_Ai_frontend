import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/landing/page-shell";
import { Container, Eyebrow, Lead } from "@/components/landing/primitives";
import { fmtPostDate, POSTS, postPath } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog · RankFix AI",
  description: "Practical guides to technical SEO audits, Search Console and fixing the pages that are close to ranking.",
  alternates: { canonical: absoluteUrl("/blog") },
  openGraph: { type: "website", url: absoluteUrl("/blog"), title: "RankFix AI blog", siteName: "RankFix AI", images: ["/opengraph-image"] },
};

export default function BlogIndex() {
  return (
    <PageShell>
      <Container className="pb-24 pt-14 sm:pt-20">
        <Eyebrow>Blog</Eyebrow>
        <h1 className="lp-h2 mt-5 max-w-[14em]">Guides to technical SEO and Search Console.</h1>
        <Lead className="mt-5 max-w-[34em]">How to audit a site, read the results, and fix what&rsquo;s holding your pages back.</Lead>

        <ul className="mt-14 border-t border-lp-line">
          {POSTS.map((p) => (
            <li key={p.slug} className="border-b border-lp-line">
              <Link href={postPath(p.slug)} className="group grid gap-3 py-8 no-underline md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-baseline md:gap-10">
                <span className="font-lp-mono text-[12.5px] text-lp-ink3">
                  <time dateTime={p.published}>{fmtPostDate(p.published)}</time>
                </span>
                <span>
                  <span className="block text-[clamp(20px,1.7vw,26px)] font-[560] leading-[1.25] tracking-[-0.035em] text-lp-ink group-hover:underline group-hover:decoration-lp-ink/30 group-hover:underline-offset-4">
                    {p.title}
                  </span>
                  <span className="mt-2 block max-w-[46em] text-[15.5px] leading-relaxed text-lp-ink2">{p.description}</span>
                </span>
                <span className="font-lp-mono text-[12.5px] text-lp-ink3">{p.readMinutes} min read</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </PageShell>
  );
}
