import type { ReactNode } from "react";
import { LEGAL, missingLegal, type LegalKey } from "@/lib/legal";
import { PageShell } from "./page-shell";
import { Container, Eyebrow } from "./primitives";

/** A legal page. When business details it uses are not configured, it says so at the top instead of hiding the gaps. */
export function LegalPage({ title, uses, children }: { title: string; uses: LegalKey[]; children: ReactNode }) {
  const missing = missingLegal([...uses, "updated"]);
  return (
    <PageShell>
      <Container className="pb-24 pt-14 sm:pt-20">
        <article className="mx-auto max-w-[46rem]">
          <Eyebrow>Legal</Eyebrow>
          <h1 className="lp-h2 mt-5">{title}</h1>
          <p className="mt-4 font-lp-mono text-[12.5px] text-lp-ink3">Last updated: {LEGAL.updated ?? <Ph label="date" />}</p>
          {missing.length > 0 && (
            <p role="note" className="mt-6 rounded-xl border border-amber-br bg-amber-bg px-4 py-3 text-[14px] text-amber">
              Draft: this page is not complete yet. Details in [brackets] have not been provided by the business.
            </p>
          )}
          <div className="lp-prose mt-10">{children}</div>
        </article>
      </Container>
    </PageShell>
  );
}

/** A configured value, or a visible placeholder. */
export function Ph({ value, label }: { value?: string | null; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="rounded bg-amber-bg px-1 text-amber">[{label}]</mark>;
}

export const Business = () => <Ph value={LEGAL.businessName} label="legal business name" />;
export const SupportEmail = () =>
  LEGAL.supportEmail ? <a href={`mailto:${LEGAL.supportEmail}`}>{LEGAL.supportEmail}</a> : <Ph label="support email" />;
