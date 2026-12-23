import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FreeAuditForm } from "@/components/landing/free-audit-form";
import { PageShell } from "@/components/landing/page-shell";
import { Container } from "@/components/landing/primitives";
import { fmtPostDate, getPost, POSTS, postPath } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await props.params).slug);
  if (!post) return {};
  const url = absoluteUrl(postPath(post.slug));
  return {
    title: post.seoTitle,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: post.seoTitle, description: post.description, siteName: "RankFix AI", publishedTime: post.published, modifiedTime: post.updated, images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: post.seoTitle, description: post.description, images: ["/opengraph-image"] },
  };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const post = getPost((await props.params).slug);
  if (!post) notFound();
  const url = absoluteUrl(postPath(post.slug));
  const others = POSTS.filter((p) => p.slug !== post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        datePublished: post.published,
        dateModified: post.updated,
        mainEntityOfPage: url,
        url,
        image: absoluteUrl("/opengraph-image"),
        inLanguage: "en",
        keywords: post.keywords.join(", "),
        author: { "@type": "Organization", name: "RankFix AI", url: absoluteUrl("/") },
        publisher: { "@type": "Organization", name: "RankFix AI", url: absoluteUrl("/"), logo: { "@type": "ImageObject", url: absoluteUrl("/apple-icon.png") } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  const Body = post.Body;
  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="pb-24 pt-10 sm:pt-14">
        <article className="mx-auto max-w-[44rem]">
          <nav aria-label="Breadcrumb" className="font-lp-mono text-[12.5px] text-lp-ink3">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="no-underline hover:text-lp-ink">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog" className="no-underline hover:text-lp-ink">Blog</Link>
              </li>
            </ol>
          </nav>
          <h1 className="mt-6 text-[clamp(32px,3.6vw,52px)] font-[580] leading-[1.06] tracking-[-0.048em] text-lp-ink [text-wrap:balance]">{post.title}</h1>
          <p className="mt-5 font-lp-mono text-[12.5px] text-lp-ink3">
            RankFix AI · <time dateTime={post.published}>{fmtPostDate(post.published)}</time>
            {post.updated !== post.published && (
              <>
                {" "}· updated <time dateTime={post.updated}>{fmtPostDate(post.updated)}</time>
              </>
            )}{" "}
            · {post.readMinutes} min read
          </p>

          <div className="lp-prose mt-10">
            <Body />
          </div>

          <aside aria-labelledby="cta-title" className="mt-16 rounded-2xl border border-lp-line bg-lp-panel p-[clamp(22px,3vw,36px)]">
            <h2 id="cta-title" className="text-[clamp(22px,2vw,28px)] font-[580] leading-[1.15] tracking-[-0.04em] text-lp-ink">
              Get a technical SEO report for your page, free
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-lp-ink2">297 checks, a score out of 100 and a fix for every problem. About 15 seconds, no sign-up.</p>
            <FreeAuditForm className="mt-6" />
          </aside>

          {others.length > 0 && (
            <section aria-labelledby="more-title" className="mt-16">
              <h2 id="more-title" className="lp-eyebrow">More from the blog</h2>
              <ul className="mt-4 border-t border-lp-line">
                {others.map((p) => (
                  <li key={p.slug} className="border-b border-lp-line">
                    <Link href={postPath(p.slug)} className="block py-5 no-underline">
                      <span className="block text-[18px] font-[560] tracking-[-0.03em] text-lp-ink hover:underline hover:decoration-lp-ink/30 hover:underline-offset-4">{p.title}</span>
                      <span className="mt-1 block text-[14.5px] text-lp-ink3">{p.readMinutes} min read</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </Container>
    </PageShell>
  );
}
