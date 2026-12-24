import Link from "next/link";
import { LEGAL_LINKS } from "@/lib/legal";
import { FOOTER, SITE } from "./landing-content";
import { Wordmark } from "./logo";
import { Container } from "./primitives";

export function Footer() {
  return (
    <footer className="border-t border-lp-line">
      <Container className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.15fr_1fr_1fr] lg:py-20">
        <div>
          <Wordmark size="lg" accent="text-brand" />
          <p className="mt-5 max-w-[20rem] text-[15px] leading-relaxed text-lp-ink3">{FOOTER.tagline}</p>
        </div>
        {FOOTER.groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="lp-eyebrow flex flex-wrap items-center gap-2 text-[11.5px]">
              {g.title}
              {"note" in g && g.note && (
                <span className="rounded-full border border-green-br bg-green-bg px-2 py-px font-sans text-[10.5px] normal-case tracking-normal text-green">{g.note}</span>
              )}
            </h2>
            <ul className="mt-5 space-y-3">
              {g.links.map((l) => (
                <li key={l.label}>
                  {"external" in l && l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-[15px] tracking-[-0.015em] text-lp-ink2 no-underline transition-colors hover:text-lp-ink">
                      {l.label} <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : l.href.includes("#") ? (
                    <a href={l.href} className="text-[15px] tracking-[-0.015em] text-lp-ink2 no-underline transition-colors hover:text-lp-ink">{l.label}</a>
                  ) : (
                    <Link href={l.href} className="text-[15px] tracking-[-0.015em] text-lp-ink2 no-underline transition-colors hover:text-lp-ink">{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="flex flex-wrap justify-between gap-4 border-t border-lp-line py-6 font-lp-mono text-[12px] text-lp-ink3">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2">
          {LEGAL_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-lp-ink3 no-underline hover:text-lp-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <span>Read-only Search Console access · we never edit your site</span>
      </Container>
    </footer>
  );
}
