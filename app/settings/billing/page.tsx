"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Banner, Button, Card, Chip, ErrorText, brandLink, selectClass, type Tone } from "@/components/ui";
import { useMe } from "@/hooks/use-auth";
import {
  createCheckout,
  createRenewal,
  useBillingOverview,
  useCancelSubscription,
  useChangePlan,
  usePayments,
  usePlans,
  useResumeSubscription,
  useUsage,
} from "@/hooks/use-billing";
import { ApiError } from "@/lib/api";
import {
  describeLimit,
  fmtDate,
  formatMoney,
  intervalLabel,
  yearlySaving,
  type BillingInterval,
  type BillingOverview,
  type Catalog,
  type CheckoutSession,
  type PublicPlan,
  type SubscriptionStatus,
} from "@/lib/billing";
import { openCheckout, type CheckoutOutcome } from "@/lib/razorpay-checkout";

export default function BillingPage() {
  return (
    <Suspense>
      <Billing />
    </Suspense>
  );
}

const STATUS: Record<SubscriptionStatus, [Tone, string]> = {
  ACTIVE: ["green", "Active"],
  PAST_DUE: ["amber", "Payment overdue"],
  INCOMPLETE: ["blue", "Awaiting payment"],
  CANCELLED: ["rest", "Cancelled"],
  EXPIRED: ["rest", "Expired"],
};

const canManage = (o: BillingOverview) => o.organization.role === "OWNER" || o.organization.role === "ADMIN";

function Billing() {
  const me = useMe();
  const params = useSearchParams();
  const orgs = me.data?.organizations ?? [];
  const [orgId, setOrgId] = useState<string | undefined>(undefined);
  const overview = useBillingOverview(orgId);
  const plans = usePlans();
  const [notice, setNotice] = useState<{ tone: Tone; text: string } | null>(null);

  const o = overview.data;
  // From the pricing page: /settings/billing?plan=pro&interval=YEAR preselects that plan (it never pays by itself).
  const wantedPlan = params.get("plan");
  const wantedInterval = params.get("interval") === "YEAR" ? "YEAR" : "MONTH";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Billing</h1>
          <p className="mt-1 max-w-[74ch] text-[13.4px] text-ink2">Your plan, this month&apos;s usage and your payments. Prices are in Indian rupees.</p>
        </div>
        {orgs.length > 1 && (
          <select aria-label="Organization" className={selectClass} value={orgId ?? o?.organization.id ?? ""} onChange={(e) => setOrgId(e.target.value)}>
            {orgs.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {overview.isPending && <p className="text-[13px] text-ink3">Loading…</p>}
      <ErrorText error={overview.error} />
      {notice && <Banner tone={notice.tone}>{notice.text}</Banner>}

      {o && (
        <>
          {o.billing.enabled && o.billing.mode === "TEST" && (
            <Banner tone="blue">Test mode: payments use Razorpay test cards and no real money is charged.</Banner>
          )}
          {!o.billing.enabled && o.billing.message && <Banner tone="rest">{o.billing.message}</Banner>}
          <CurrentPlan o={o} onNotice={setNotice} />
          {plans.data && <PlanPicker o={o} catalog={plans.data} wantedPlan={wantedPlan} wantedInterval={wantedInterval} onNotice={setNotice} />}
          <UsageCard organizationId={o.organization.id} />
          {canManage(o) && <PaymentsCard organizationId={o.organization.id} />}
        </>
      )}
    </div>
  );
}

// ───────────────────────── Current plan ─────────────────────────

function CurrentPlan({ o, onNotice }: { o: BillingOverview; onNotice: (n: { tone: Tone; text: string }) => void }) {
  const s = o.subscription;
  const orgId = o.organization.id;
  const cancel = useCancelSubscription(orgId);
  const resume = useResumeSubscription(orgId);
  const manage = canManage(o);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const renewOpen = Boolean(s?.renewableFrom && new Date(s.renewableFrom) <= new Date() && s.renewalMode === "MANUAL" && s.source === "PURCHASE" && !s.cancelAtPeriodEnd);
  const pay = usePay(onNotice);

  return (
    <Card title="Current plan">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[22px] font-semibold tracking-[-0.02em]">{o.plan.name}</span>
          {s ? <Chip tone={STATUS[s.status][0]}>{STATUS[s.status][1]}</Chip> : <Chip tone="rest">Free forever</Chip>}
          {s?.source === "PROMO" && <Chip tone="blue">Complimentary</Chip>}
        </div>

        {s ? (
          <dl className="grid gap-x-6 gap-y-3 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
            <Item label="Billing">{s.source === "PROMO" ? "No charge" : `${intervalLabel(s.interval)}${s.amountMinor != null ? ` · ${formatMoney(s.amountMinor, s.currency ?? "INR")}` : ""}`}</Item>
            <Item label="Current period">
              {fmtDate(s.currentPeriodStart)} – {fmtDate(s.currentPeriodEnd)}
            </Item>
            <Item label="Renewal">{s.source === "PROMO" ? "Ends on its own" : s.renewalMode === "AUTO" ? (s.cancelAtPeriodEnd ? "Automatic renewal stopped" : "Renews automatically") : "You renew manually"}</Item>
            <Item label={s.cancelAtPeriodEnd ? "Changes on" : s.renewalMode === "AUTO" ? "Next charge" : "Access until"}>{fmtDate(s.currentPeriodEnd)}</Item>
          </dl>
        ) : (
          <p className="text-[13px] text-ink2">You are on the Free plan. Every working tool is included with smaller monthly limits. Upgrade any time for more.</p>
        )}

        {s?.status === "PAST_DUE" && (
          <Banner tone="amber">
            The last automatic renewal did not go through. Your paid features stay on until {fmtDate(s.graceUntil)}; after that the account moves to Free. Your data is kept.
          </Banner>
        )}
        {s?.cancelAtPeriodEnd && s.scheduledPlan && (
          <Banner tone="amber">
            <span className="flex-1">
              Moves to {s.scheduledPlan.name} on {fmtDate(s.currentPeriodEnd)}. Until then you keep everything in {o.plan.name}. Nothing is deleted when the plan changes.
            </span>
            {manage && s.renewalMode === "MANUAL" && (
              <Button variant="secondary" disabled={resume.isPending} onClick={() => resume.mutate(undefined, { onSuccess: () => onNotice({ tone: "green", text: `You stay on ${o.plan.name}.` }) })}>
                Keep {o.plan.name}
              </Button>
            )}
          </Banner>
        )}
        {s?.renewalMode === "MANUAL" && s.source === "PURCHASE" && !s.cancelAtPeriodEnd && !renewOpen && s.renewableFrom && (
          <p className="text-[12.5px] text-ink3">You can renew from {fmtDate(s.renewableFrom)}. Renewing adds one {s.interval === "YEAR" ? "year" : "month"} after {fmtDate(s.currentPeriodEnd)}.</p>
        )}

        {manage && s && (
          <div className="flex flex-wrap items-center gap-2">
            {renewOpen && o.billing.enabled && (
              <Button disabled={pay.busy} onClick={() => pay.run(() => createRenewal(orgId))}>
                Renew for {s.interval === "YEAR" ? "a year" : "a month"}
                {s.amountMinor != null ? ` · ${formatMoney(s.amountMinor, s.currency ?? "INR")}` : ""}
              </Button>
            )}
            {s.source === "PURCHASE" && !s.cancelAtPeriodEnd && (s.status === "ACTIVE" || s.status === "PAST_DUE") &&
              (confirmCancel ? (
                <>
                  <span className="text-[12.5px] text-ink2">
                    {s.renewalMode === "AUTO" ? "Stop automatic renewal?" : "Cancel?"} You keep {o.plan.name} until {fmtDate(s.currentPeriodEnd)}, then move to Free. No refund is made for the time left.
                  </span>
                  <Button
                    variant="danger"
                    disabled={cancel.isPending}
                    onClick={() =>
                      cancel.mutate(undefined, {
                        onSuccess: () => {
                          setConfirmCancel(false);
                          onNotice({ tone: "green", text: `Cancelled. ${o.plan.name} stays active until ${fmtDate(s.currentPeriodEnd)}.` });
                        },
                      })
                    }
                  >
                    Yes, cancel
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
                    Keep plan
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={() => setConfirmCancel(true)}>
                  {s.renewalMode === "AUTO" ? "Cancel automatic renewal" : "Cancel plan"}
                </Button>
              ))}
          </div>
        )}
        {!manage && <p className="text-[12.5px] text-ink3">Only owners and admins of {o.organization.name} can change the plan or see payments.</p>}
        <ErrorText error={cancel.error ?? resume.error ?? pay.error} />
        {pay.outcome}
      </div>
    </Card>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[11.5px] text-ink3">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  );
}

// ───────────────────────── Paying ─────────────────────────

/** Runs checkout: server session → Razorpay window → server verification. Shows the outcome in plain words. */
function usePay(onNotice: (n: { tone: Tone; text: string }) => void) {
  const qc = useQueryClient();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  // A payment the server has not confirmed yet (webhook on its way): refresh for a minute.
  useEffect(() => {
    if (!pending) return;
    const t = window.setInterval(() => qc.invalidateQueries({ queryKey: ["billing"] }), 5000);
    const stop = window.setTimeout(() => setPending(false), 60_000);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(stop);
    };
  }, [pending, qc]);

  async function run(start: () => Promise<CheckoutSession>) {
    setBusy(true);
    setError(null);
    try {
      const session = await start();
      const outcome: CheckoutOutcome = await openCheckout(session);
      if (outcome.status === "active") {
        onNotice({ tone: "green", text: `Payment confirmed. ${session.planName} is active.` });
        router.replace("/settings/billing");
      } else if (outcome.status === "pending") {
        setPending(true);
        onNotice({ tone: "blue", text: "Payment received. We are waiting for Razorpay to confirm it; this page updates on its own." });
      } else if (outcome.status === "failed") {
        onNotice({ tone: "red", text: outcome.message });
      } else {
        onNotice({
          tone: "rest",
          text: outcome.lastError
            ? `Payment not completed: ${outcome.lastError} No money was taken for a failed attempt.`
            : "Payment window closed. If you completed a payment, it shows here within a few minutes.",
        });
      }
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, "CHECKOUT", e instanceof Error ? e.message : "Checkout failed"));
    } finally {
      setBusy(false);
      qc.invalidateQueries({ queryKey: ["billing"] });
    }
  }

  return { busy, error, run, outcome: pending ? <p className="text-[12.5px] text-ink3">Confirming payment…</p> : null };
}

// ───────────────────────── Plans ─────────────────────────

function PlanPicker({
  o,
  catalog,
  wantedPlan,
  wantedInterval,
  onNotice,
}: {
  o: BillingOverview;
  catalog: Catalog;
  wantedPlan: string | null;
  wantedInterval: BillingInterval;
  onNotice: (n: { tone: Tone; text: string }) => void;
}) {
  const [interval, setPeriod] = useState<BillingInterval>(wantedInterval);
  const [selected, setSelected] = useState<string | null>(wantedPlan && wantedPlan !== o.plan.id ? wantedPlan : null);
  const manage = canManage(o);
  // Public plans come in rank order; a hidden current plan (e.g. a retired one) falls back to its stored rank.
  const currentIdx = catalog.plans.findIndex((p) => p.id === o.plan.id);
  const currentRank = currentIdx >= 0 ? currentIdx : o.plan.rank;
  const selectedPlan = catalog.plans.find((p) => p.id === selected) ?? null;

  return (
    <Card
      title="Plans"
      action={
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-md border border-line p-0.5 text-[12.5px]">
          {(["MONTH", "YEAR"] as const).map((i) => (
            <button key={i} type="button" role="radio" aria-checked={interval === i} onClick={() => setPeriod(i)} className={`cursor-pointer rounded px-2.5 py-1 ${interval === i ? "bg-brand-tint font-medium text-ink" : "text-ink3"}`}>
              {i === "MONTH" ? "Monthly" : "Yearly"}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {catalog.plans.map((p) => {
          const rank = catalog.plans.findIndex((x) => x.id === p.id);
          const isCurrent = p.id === o.plan.id;
          const price = p.prices[interval];
          const saving = interval === "YEAR" ? yearlySaving(p) : null;
          const higher = rank > currentRank;
          return (
            <div key={p.id} className={`flex flex-col rounded-lg border p-3.5 ${selected === p.id ? "border-brand ring-[3px] ring-brand-tint" : isCurrent ? "border-brand" : "border-line"}`}>
              <div className="flex items-center gap-2">
                <h3 className="text-[15px]">{p.name}</h3>
                {isCurrent && <Chip tone="green">Current</Chip>}
              </div>
              <p className="mt-2 text-[20px] font-semibold tabular-nums">
                {p.isFree ? formatMoney(0) : price ? formatMoney(price.amountMinor, price.currency) : "—"}
                <span className="ml-1 text-[12px] font-normal text-ink3">{p.isFree ? "" : interval === "YEAR" ? "/ year" : "/ month"}</span>
              </p>
              <p className="min-h-[1.3em] text-[11.5px] text-green">{saving ? `Save ${formatMoney(saving.amountMinor)} (${saving.percent}%) vs monthly` : ""}</p>
              <ul className="mt-2 flex-1 space-y-1 text-[12px] text-ink2">
                {catalog.features.map((f) => {
                  const v = p.features[f.key];
                  return v?.included && f.kind !== "FLAG" ? (
                    <li key={f.key} className="flex justify-between gap-2">
                      <span>{f.name}</span>
                      <span className="tabular-nums text-ink">{describeLimit(f, v.limit)}</span>
                    </li>
                  ) : null;
                })}
              </ul>
              {manage && !isCurrent && (
                <div className="mt-3">
                  <PlanAction plan={p} higher={higher} o={o} catalog={catalog} onSelect={() => setSelected(p.id)} onNotice={onNotice} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {selectedPlan && manage && <Confirm key={`${selectedPlan.id}-${interval}`} plan={selectedPlan} interval={interval} o={o} catalog={catalog} onClose={() => setSelected(null)} onNotice={onNotice} />}
    </Card>
  );
}

function PlanAction({ plan, higher, o, catalog, onSelect, onNotice }: { plan: PublicPlan; higher: boolean; o: BillingOverview; catalog: Catalog; onSelect: () => void; onNotice: (n: { tone: Tone; text: string }) => void }) {
  const change = useChangePlan(o.organization.id);
  const cancel = useCancelSubscription(o.organization.id);
  const s = o.subscription;
  if (higher) {
    return (
      <Button className="w-full" disabled={!catalog.checkout.enabled} title={catalog.checkout.enabled ? undefined : catalog.checkout.message ?? undefined} onClick={onSelect}>
        {o.plan.isFree ? `Choose ${plan.name}` : `Upgrade to ${plan.name}`}
      </Button>
    );
  }
  if (!s || s.source === "PROMO") return null;
  if (s.scheduledPlan?.id === plan.id) return <p className="text-center text-[12px] text-ink3">Starts {fmtDate(s.currentPeriodEnd)}</p>;
  const m = plan.isFree ? cancel : change;
  return (
    <>
      <Button
        variant="secondary"
        className="w-full"
        disabled={m.isPending}
        onClick={() =>
          (plan.isFree ? cancel.mutateAsync(undefined) : change.mutateAsync(plan.id)).then(() =>
            onNotice({ tone: "green", text: `${plan.name} starts on ${fmtDate(s.currentPeriodEnd)}. You keep ${o.plan.name} until then.` }),
          ).catch(() => undefined)
        }
      >
        Switch to {plan.name} at period end
      </Button>
      <ErrorText error={m.error} />
    </>
  );
}

function Confirm({ plan, interval, o, catalog, onClose, onNotice }: { plan: PublicPlan; interval: BillingInterval; o: BillingOverview; catalog: Catalog; onClose: () => void; onNotice: (n: { tone: Tone; text: string }) => void }) {
  const price = plan.prices[interval];
  // Razorpay subscriptions are the default when they are set up; the customer can untick it to pay for one period.
  const [autoRenew, setAutoRenew] = useState(catalog.checkout.autoRenewEnabled);
  const pay = usePay(onNotice);
  const upgrade = !o.plan.isFree;
  if (!price) return null;
  return (
    <div className="mt-4 space-y-3 rounded-lg border border-line bg-hover/40 p-4 text-[13px]">
      <h3 className="text-[14px]">
        {plan.name}, {interval === "YEAR" ? "yearly" : "monthly"}: {formatMoney(price.amountMinor, price.currency)}
      </h3>
      <ul className="list-disc space-y-1 pl-5 text-ink2">
        <li>
          Starts as soon as the payment is confirmed and runs for one {interval === "YEAR" ? "year" : "month"}.
        </li>
        {upgrade && <li>Your current {o.plan.name} plan ends at the same moment. The unused part of it is not credited or refunded.</li>}
        <li>{autoRenew ? "Renews automatically at the same price until you cancel. You can cancel any time; it stops at the end of the paid period." : "Does not renew by itself. We remind you here, and you can renew from the last period."}</li>
        <li>Your projects and data stay as they are.</li>
      </ul>
      {catalog.checkout.autoRenewEnabled && (
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} />
          Renew automatically (card or UPI mandate)
        </label>
      )}
      <p className="text-[12px] text-ink3">
        By paying you agree to the <Link className={brandLink} href="/terms">Terms</Link>, the <Link className={brandLink} href="/refund-policy">Refund policy</Link> and the{" "}
        <Link className={brandLink} href="/cancellation-policy">Cancellation policy</Link>. Payments are processed by Razorpay; RankFix never sees your card details.
      </p>
      <div className="flex gap-2">
        <Button disabled={pay.busy} onClick={() => pay.run(() => createCheckout({ organizationId: o.organization.id, planId: plan.id, interval, autoRenew }))}>
          {pay.busy ? "Opening payment…" : `Pay ${formatMoney(price.amountMinor, price.currency)}`}
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Not now
        </Button>
      </div>
      <ErrorText error={pay.error} />
      {pay.outcome}
    </div>
  );
}

// ───────────────────────── Usage ─────────────────────────

function UsageCard({ organizationId }: { organizationId: string }) {
  const usage = useUsage(organizationId);
  const u = usage.data;
  return (
    <Card title="Usage" action={u && <span className="text-[12px] text-ink3">Monthly counts reset {fmtDate(u.periodEnd)}</span>}>
      <ErrorText error={usage.error} />
      {u && (
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {u.items.map((i) => {
            const pct = i.limit ? Math.min(100, Math.round((i.used / i.limit) * 100)) : 0;
            const tone = i.overLimit || (i.limit != null && i.used >= i.limit) ? "bg-red" : pct >= 80 ? "bg-amber" : "bg-brand";
            return (
              <li key={i.key}>
                <div className="flex justify-between text-[12.5px]">
                  <span className="text-ink2">
                    {i.name}
                    {i.kind === "QUOTA" ? " this month" : ""}
                  </span>
                  <span className="tabular-nums">
                    {i.used.toLocaleString("en-IN")} / {i.limit?.toLocaleString("en-IN") ?? "—"}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line2" role="progressbar" aria-label={i.name} aria-valuenow={i.used} aria-valuemin={0} aria-valuemax={i.limit ?? undefined}>
                  <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
                </div>
                {i.overLimit && <p className="mt-1 text-[11.5px] text-red">Above this plan&apos;s limit. Existing items keep working; you can&apos;t add more until you are under it or upgrade.</p>}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

// ───────────────────────── Payments ─────────────────────────

const PAYMENT_STATUS: Record<string, [Tone, string]> = {
  CAPTURED: ["green", "Paid"],
  AUTHORIZED: ["blue", "Processing"],
  FAILED: ["red", "Failed"],
  REFUNDED: ["rest", "Refunded"],
  PARTIALLY_REFUNDED: ["amber", "Partly refunded"],
};

function PaymentsCard({ organizationId }: { organizationId: string }) {
  const payments = usePayments(organizationId);
  return (
    <Card title="Payments and receipts">
      <ErrorText error={payments.error} />
      {payments.data && payments.data.length === 0 && <p className="text-[13px] text-ink3">No payments yet.</p>}
      {payments.data && payments.data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-[12.5px]">
            <thead className="text-[11px] text-ink3">
              <tr>
                <th className="pb-1 font-medium">Date</th>
                <th className="pb-1 font-medium">Plan</th>
                <th className="pb-1 font-medium">Period</th>
                <th className="pb-1 text-right font-medium">Amount</th>
                <th className="pb-1 font-medium">Status</th>
                <th className="pb-1 font-medium">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line2">
              {payments.data.map((p) => {
                const [tone, label] = PAYMENT_STATUS[p.status] ?? ["rest", p.status];
                return (
                  <tr key={p.id}>
                    <td className="py-1.5">{fmtDate(p.createdAt)}</td>
                    <td className="py-1.5">
                      {p.planName ?? "—"}
                      {p.interval ? ` · ${intervalLabel(p.interval).toLowerCase()}` : ""}
                      {p.mode === "TEST" && <span className="ml-1.5 text-[11px] text-ink3">(test)</span>}
                    </td>
                    <td className="py-1.5">{p.periodStart ? `${fmtDate(p.periodStart)} – ${fmtDate(p.periodEnd)}` : "—"}</td>
                    <td className="py-1.5 text-right tabular-nums">
                      {formatMoney(p.amountMinor, p.currency)}
                      {p.amountRefundedMinor > 0 && <span className="block text-[11px] text-ink3">−{formatMoney(p.amountRefundedMinor, p.currency)} refunded</span>}
                    </td>
                    <td className="py-1.5">
                      <Chip tone={tone}>{label}</Chip>
                      {p.status === "FAILED" && p.failureReason && <span className="block text-[11px] text-ink3">{p.failureReason}</span>}
                    </td>
                    <td className="py-1.5">
                      {p.receiptNumber && p.status !== "FAILED" && p.status !== "AUTHORIZED" ? (
                        <Link className={brandLink} href={`/settings/billing/receipts/${p.id}`}>
                          {p.receiptNumber}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
