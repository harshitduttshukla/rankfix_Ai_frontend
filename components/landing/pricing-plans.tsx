"use client";

import Link from "next/link";
import { useState } from "react";
import { usePlans } from "@/hooks/use-billing";
import { describeLimit, formatMoney, yearlySaving, type BillingInterval, type Catalog, type PublicPlan } from "@/lib/billing";
import { PRICING_COPY } from "./landing-content";

/** Plan cards from GET /api/billing/plans. No prices live in the frontend, and AI features are never listed here. */
export function PricingPlans() {
  const plans = usePlans();
  const [interval, setPeriod] = useState<BillingInterval>("MONTH");

  if (plans.isPending) return <div className="h-[420px] animate-pulse rounded-2xl border border-lp-line bg-lp-panel" aria-label="Loading plans" />;
  if (plans.isError || !plans.data) {
    return (
      <p className="rounded-2xl border border-lp-line bg-lp-panel p-8 text-[15px] text-lp-ink2">
        Plans could not be loaded right now. <Link href="/register" className="text-lp-ink underline">Start on the Free plan</Link> and see paid plans in your account.
      </p>
    );
  }
  const catalog = plans.data;
  const bestSaving = Math.max(0, ...catalog.plans.map((p) => yearlySaving(p)?.percent ?? 0));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-lp-line bg-lp-panel p-1">
          {(["MONTH", "YEAR"] as const).map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={interval === i}
              onClick={() => setPeriod(i)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-[14px] font-[520] transition-colors ${interval === i ? "bg-lp-ink text-lp-bg" : "text-lp-ink2 hover:text-lp-ink"}`}
            >
              {i === "MONTH" ? "Monthly" : "Yearly"}
              {i === "YEAR" && bestSaving > 0 && <span className={`ml-1.5 text-[12px] ${interval === i ? "opacity-80" : "text-lp-good"}`}>save up to {bestSaving}%</span>}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-lp-ink3">{PRICING_COPY.currencyNote}</p>
      </div>

      {!catalog.checkout.enabled && catalog.checkout.message && (
        <p className="mt-6 rounded-xl border border-lp-line bg-lp-panel px-5 py-3 text-[14px] text-lp-ink2" role="status">
          {catalog.checkout.message}
        </p>
      )}

      <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {catalog.plans.map((p) => (
          <PlanCard key={p.id} plan={p} catalog={catalog} interval={interval} />
        ))}
      </ul>
      <p className="mt-6 text-[13px] leading-relaxed text-lp-ink3">
        {PRICING_COPY.footnote}{" "}
        <Link href="/refund-policy" className="underline">Refunds</Link> · <Link href="/cancellation-policy" className="underline">Cancellation</Link> ·{" "}
        <Link href="/terms" className="underline">Terms</Link>
      </p>
    </div>
  );
}

function PlanCard({ plan, catalog, interval }: { plan: PublicPlan; catalog: Catalog; interval: BillingInterval }) {
  const price = plan.prices[interval];
  const saving = interval === "YEAR" ? yearlySaving(plan) : null;
  const sellable = !plan.isFree && catalog.checkout.enabled && price;
  const next = `/settings/billing?plan=${plan.id}&interval=${interval}`;

  return (
    <li className={`flex flex-col rounded-2xl border p-6 ${plan.highlighted ? "border-lp-ink/60 bg-lp-raised shadow-lp-window" : "border-lp-line bg-lp-panel"}`}>
      <div className="flex items-center gap-2">
        <h3 className="text-[20px] font-[580] tracking-[-0.03em] text-lp-ink">{plan.name}</h3>
        {plan.highlighted && <span className="rounded-full bg-brand-btn px-2 py-0.5 text-[11px] font-[600] text-on-brand">Most popular</span>}
      </div>
      {plan.tagline && <p className="mt-1 min-h-[2.6em] text-[13.5px] text-lp-ink3">{plan.tagline}</p>}

      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="text-[38px] font-[520] leading-none tabular-nums tracking-[-0.05em] text-lp-ink">{formatMoney(plan.isFree ? 0 : price?.amountMinor ?? 0, catalog.currency)}</span>
        <span className="text-[14px] text-lp-ink3">{plan.isFree ? "forever" : interval === "YEAR" ? "/ year" : "/ month"}</span>
      </p>
      <p className="mt-1.5 min-h-[1.4em] text-[12.5px] text-lp-good">
        {saving ? `Save ${formatMoney(saving.amountMinor, catalog.currency)} (${saving.percent}%) vs 12 monthly payments` : ""}
      </p>

      <div className="mt-5">
        {plan.isFree ? (
          <Link href="/register" className="flex h-10 items-center justify-center rounded-full border border-lp-ink/40 text-[14px] font-[560] text-lp-ink no-underline hover:bg-lp-ink hover:text-lp-bg">
            Start free
          </Link>
        ) : sellable ? (
          <Link
            href={`/register?next=${encodeURIComponent(next)}`}
            className={`flex h-10 items-center justify-center rounded-full text-[14px] font-[560] no-underline ${plan.highlighted ? "bg-brand-btn text-on-brand hover:brightness-110" : "bg-lp-ink text-lp-bg hover:opacity-90"}`}
          >
            Choose {plan.name}
          </Link>
        ) : (
          <span className="flex h-10 cursor-not-allowed items-center justify-center rounded-full border border-lp-line text-[14px] text-lp-ink3" aria-disabled="true">
            Not on sale yet
          </span>
        )}
      </div>

      <ul className="mt-6 space-y-2.5 border-t border-lp-line pt-5 text-[13.5px]">
        {catalog.features.map((f) => {
          const v = plan.features[f.key];
          if (!v?.included) return null;
          return (
            <li key={f.key} className="flex justify-between gap-3">
              <span className="text-lp-ink2">{f.name}</span>
              <span className="text-right font-[520] tabular-nums text-lp-ink">{describeLimit(f, v.limit)}</span>
            </li>
          );
        })}
      </ul>
    </li>
  );
}
