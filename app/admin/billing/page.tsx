"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Banner, Button, Card, Chip, ErrorText, Field, selectClass } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { fmtDate, formatMoney, type BillingInterval, type FeatureKind } from "@/lib/billing";

/**
 * Platform admin for billing: plans, limits, prices, feature visibility, complimentary plans, and read-only views of
 * subscriptions, payments, webhooks, the audit log and revenue. The server allows these routes to platform admins only
 * (it answers 404 to everyone else) and records every change in the billing audit log.
 */

interface AdminPrice { id: string; planId: string; interval: BillingInterval; currency: string; amountMinor: number; version: number; isActive: boolean; createdAt: string; retiredAt: string | null }
interface AdminPlan { id: string; name: string; tagline: string; description: string; sortOrder: number; isFree: boolean; isPublic: boolean; isActive: boolean; highlighted: boolean; prices: AdminPrice[]; features: { planId: string; featureKey: string; enabled: boolean; limit: number | null }[] }
interface AdminFeature { key: string; name: string; description: string; kind: FeatureKind; unit: string; isAi: boolean; isEnabled: boolean; isProductionReady: boolean; isPublic: boolean }
interface Overview {
  status: { enabled: boolean; reason: string | null; mode: "TEST" | "LIVE"; autoRenewEnabled: boolean; aiFeaturesEnabled: boolean };
  plans: AdminPlan[];
  features: AdminFeature[];
  providerRefs: { priceId: string; provider: string; mode: string; providerPlanId: string }[];
}

const TABS = ["Plans and limits", "Prices", "Features", "Complimentary plans", "Subscriptions", "Payments", "Webhooks", "Audit log", "Revenue"] as const;
type Tab = (typeof TABS)[number];
const KEY = ["admin-billing"] as const;

function useAdmin<T>(path: string, enabled = true) {
  return useQuery({ queryKey: [...KEY, path], queryFn: () => api<T>(`/api/admin/billing${path}`), enabled, retry: false });
}

function useAdminMutation<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export default function AdminBillingPage() {
  const overview = useAdmin<Overview>("");
  const [tab, setTab] = useState<Tab>(TABS[0]);

  if (overview.error instanceof ApiError && overview.error.status === 404) return <p className="text-[13px] text-ink3">Page not found.</p>;
  const o = overview.data;
  return (
    <div className="space-y-5">
      <div>
        <h1>Billing admin</h1>
        <p className="mt-1 text-[13.4px] text-ink2">Every change here is recorded in the audit log. Limits are whole numbers: unlimited is not allowed.</p>
      </div>
      <ErrorText error={overview.error} />
      {o && (
        <>
          <div className="flex flex-wrap gap-2">
            <Chip tone={o.status.enabled ? "green" : "rest"}>{o.status.enabled ? "Checkout on" : `Checkout off (${o.status.reason?.toLowerCase().replace(/_/g, " ")})`}</Chip>
            <Chip tone={o.status.mode === "LIVE" ? "amber" : "blue"}>{o.status.mode === "LIVE" ? "Live mode" : "Test mode"}</Chip>
            <Chip tone="rest">Automatic renewal {o.status.autoRenewEnabled ? "on" : "off"}</Chip>
            <Chip tone={o.status.aiFeaturesEnabled ? "amber" : "rest"}>AI features {o.status.aiFeaturesEnabled ? "on" : "off"}</Chip>
          </div>
          <nav className="flex flex-wrap gap-1 border-b border-line" aria-label="Billing admin sections">
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} aria-current={tab === t ? "page" : undefined} className={`-mb-px cursor-pointer border-b-2 px-2.5 py-1.5 text-[13px] ${tab === t ? "border-brand font-medium text-ink" : "border-transparent text-ink3 hover:text-ink"}`}>
                {t}
              </button>
            ))}
          </nav>
          {tab === "Plans and limits" && <Limits o={o} />}
          {tab === "Prices" && <Prices o={o} />}
          {tab === "Features" && <Features o={o} />}
          {tab === "Complimentary plans" && <Grants o={o} />}
          {tab === "Subscriptions" && <Subscriptions />}
          {tab === "Payments" && <Payments />}
          {tab === "Webhooks" && <Webhooks />}
          {tab === "Audit log" && <AuditLog />}
          {tab === "Revenue" && <Revenue o={o} />}
        </>
      )}
    </div>
  );
}

// ───────────────────────── Plans and limits ─────────────────────────

function Limits({ o }: { o: Overview }) {
  const save = useAdminMutation((v: { planId: string; featureKey: string; enabled?: boolean; limit?: number | null }) =>
    api(`/api/admin/billing/plans/${v.planId}/features/${v.featureKey}`, { method: "PUT", body: { enabled: v.enabled, limit: v.limit } }),
  );
  const plan = useAdminMutation((v: { planId: string; body: Record<string, unknown> }) => api(`/api/admin/billing/plans/${v.planId}`, { method: "PATCH", body: v.body }));
  return (
    <Card title="Limits per plan">
      <ErrorText error={save.error ?? plan.error} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[12.5px]">
          <thead className="text-[11px] text-ink3">
            <tr>
              <th className="pb-2 font-medium">Feature</th>
              {o.plans.map((p) => (
                <th key={p.id} className="pb-2 font-medium">
                  {p.name}
                  <label className="ml-2 inline-flex items-center gap-1 font-normal">
                    <input type="checkbox" checked={p.isPublic} onChange={(e) => plan.mutate({ planId: p.id, body: { isPublic: e.target.checked } })} /> public
                  </label>
                  <label className="ml-2 inline-flex items-center gap-1 font-normal">
                    <input type="radio" name="highlighted" checked={p.highlighted} onChange={() => plan.mutate({ planId: p.id, body: { highlighted: true } })} /> highlighted
                  </label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line2">
            {o.features.map((f) => (
              <tr key={f.key}>
                <td className="py-1.5 pr-3">
                  {f.name}
                  <span className="block text-[11px] text-ink3">
                    {f.kind.toLowerCase()}
                    {f.kind !== "FLAG" ? ` · ${f.unit}` : ""}
                    {f.isAi ? " · AI" : ""}
                  </span>
                </td>
                {o.plans.map((p) => {
                  const pf = p.features.find((x) => x.featureKey === f.key);
                  const locked = f.isAi && p.isFree;
                  return (
                    <td key={p.id} className="py-1.5 pr-3">
                      {locked ? (
                        <span className="text-[11.5px] text-ink3">Never on Free</span>
                      ) : (
                        <LimitCell feature={f} enabled={pf?.enabled ?? false} limit={pf?.limit ?? null} busy={save.isPending} onSave={(enabled, limit) => save.mutate({ planId: p.id, featureKey: f.key, enabled, limit })} />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] text-ink3">A plan&apos;s limit is also capped by the server ceiling (CRAWLER_MAX_PAGES, AUDIT_MAX_PAGES). Lowering a limit never deletes data: customers above it keep what they have but can&apos;t add more.</p>
    </Card>
  );
}

function LimitCell({ feature, enabled, limit, busy, onSave }: { feature: AdminFeature; enabled: boolean; limit: number | null; busy: boolean; onSave: (enabled: boolean, limit: number | null) => void }) {
  const [value, setValue] = useState(limit == null ? "" : String(limit));
  const dirty = value !== (limit == null ? "" : String(limit));
  if (feature.kind === "FLAG") return <input type="checkbox" aria-label={`${feature.name} enabled`} checked={enabled} disabled={busy} onChange={(e) => onSave(e.target.checked, null)} />;
  return (
    <span className="inline-flex items-center gap-1">
      <input type="checkbox" aria-label={`${feature.name} enabled`} checked={enabled} disabled={busy} onChange={(e) => onSave(e.target.checked, limit ?? 0)} />
      <input
        aria-label={`${feature.name} limit`}
        inputMode="numeric"
        className="w-[76px] rounded border border-line bg-card px-1.5 py-0.5 text-[12.5px] tabular-nums"
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ""))}
      />
      {dirty && value !== "" && (
        <button type="button" className="cursor-pointer text-[11.5px] font-medium text-brand" disabled={busy} onClick={() => onSave(enabled, Number(value))}>
          Save
        </button>
      )}
    </span>
  );
}

// ───────────────────────── Prices ─────────────────────────

function Prices({ o }: { o: Overview }) {
  const [planId, setPlanId] = useState(o.plans.find((p) => !p.isFree)?.id ?? "");
  const [interval, setInterval_] = useState<BillingInterval>("MONTH");
  const [rupees, setRupees] = useState("");
  const [confirming, setConfirming] = useState(false);
  const setPrice = useAdminMutation((v: { planId: string; interval: BillingInterval; amountMinor: number }) => api("/api/admin/billing/prices", { method: "POST", body: v }));
  const amountMinor = /^\d+(\.\d{1,2})?$/.test(rupees) ? Math.round(Number(rupees) * 100) : null;
  const plan = o.plans.find((p) => p.id === planId);
  const current = plan?.prices.find((p) => p.interval === interval && p.isActive);

  return (
    <div className="space-y-4">
      <Card title="Price history">
        <table className="w-full text-left text-[12.5px]">
          <thead className="text-[11px] text-ink3">
            <tr>
              <th className="pb-1 font-medium">Plan</th>
              <th className="pb-1 font-medium">Interval</th>
              <th className="pb-1 font-medium">Version</th>
              <th className="pb-1 text-right font-medium">Amount</th>
              <th className="pb-1 font-medium">Status</th>
              <th className="pb-1 font-medium">Razorpay plan ({o.status.mode.toLowerCase()})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line2">
            {o.plans.flatMap((p) =>
              p.prices.map((pr) => (
                <tr key={pr.id}>
                  <td className="py-1.5">{p.name}</td>
                  <td className="py-1.5">{pr.interval === "YEAR" ? "Yearly" : "Monthly"}</td>
                  <td className="py-1.5">v{pr.version}</td>
                  <td className="py-1.5 text-right tabular-nums">{formatMoney(pr.amountMinor, pr.currency)}</td>
                  <td className="py-1.5">{pr.isActive ? <Chip tone="green">Active</Chip> : <span className="text-ink3">Retired {fmtDate(pr.retiredAt)}</span>}</td>
                  <td className="py-1.5 font-mono text-[11.5px] text-ink3">{o.providerRefs.find((r) => r.priceId === pr.id && r.mode === o.status.mode)?.providerPlanId ?? "—"}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </Card>
      <Card title="New price version">
        <div className="space-y-3 text-[13px]">
          <p className="text-ink2">
            A new price applies to new purchases and manual renewals from now on. Existing automatic renewals keep the price their Razorpay plan was created with; run <code>npm run billing:sync-plans</code> to create the new Razorpay plan.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="block text-[12.5px] font-medium text-ink2">Plan</span>
              <select className={selectClass} value={planId} onChange={(e) => { setPlanId(e.target.value); setConfirming(false); }}>
                {o.plans.filter((p) => !p.isFree).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="block text-[12.5px] font-medium text-ink2">Interval</span>
              <select className={selectClass} value={interval} onChange={(e) => { setInterval_(e.target.value as BillingInterval); setConfirming(false); }}>
                <option value="MONTH">Monthly</option>
                <option value="YEAR">Yearly</option>
              </select>
            </label>
            <div className="w-[160px]">
              <Field label="Amount (₹)" inputMode="decimal" value={rupees} onChange={(e) => { setRupees(e.target.value); setConfirming(false); }} placeholder="999" />
            </div>
            {!confirming ? (
              <Button disabled={amountMinor == null || amountMinor < 100} onClick={() => setConfirming(true)}>Review</Button>
            ) : null}
          </div>
          {confirming && amountMinor != null && (
            <Banner tone="amber">
              <span className="flex-1">
                Change {plan?.name} {interval === "YEAR" ? "yearly" : "monthly"} from {current ? formatMoney(current.amountMinor) : "—"} to {formatMoney(amountMinor)} for new purchases?
              </span>
              <Button disabled={setPrice.isPending} onClick={() => setPrice.mutate({ planId, interval, amountMinor }, { onSuccess: () => { setConfirming(false); setRupees(""); } })}>
                Confirm new price
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)}>Cancel</Button>
            </Banner>
          )}
          <ErrorText error={setPrice.error} />
        </div>
      </Card>
    </div>
  );
}

// ───────────────────────── Features ─────────────────────────

function Features({ o }: { o: Overview }) {
  const update = useAdminMutation((v: { key: string; body: Record<string, unknown> }) => api(`/api/admin/billing/features/${v.key}`, { method: "PATCH", body: v.body }));
  return (
    <Card title="Features">
      <ErrorText error={update.error} />
      <table className="w-full text-left text-[12.5px]">
        <thead className="text-[11px] text-ink3">
          <tr>
            <th className="pb-1 font-medium">Feature</th>
            <th className="pb-1 font-medium">Enabled</th>
            <th className="pb-1 font-medium">Production-ready</th>
            <th className="pb-1 font-medium">Shown on pricing</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line2">
          {o.features.map((f) => (
            <tr key={f.key}>
              <td className="py-1.5 pr-3">
                {f.name} {f.isAi && <Chip tone="amber">AI</Chip>}
                <span className="block text-[11px] text-ink3">{f.description}</span>
              </td>
              {(["isEnabled", "isProductionReady", "isPublic"] as const).map((k) => (
                <td key={k} className="py-1.5">
                  <input type="checkbox" aria-label={`${f.name} ${k}`} checked={f[k]} disabled={update.isPending} onChange={(e) => update.mutate({ key: f.key, body: { [k]: e.target.checked } })} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[12px] text-ink3">
        An AI feature is usable and listed only when it is enabled, production-ready, AI_FEATURES_ENABLED is on, and the plan is paid with a limit above 0. The Free plan never gets AI: the server and the database both refuse it.
      </p>
    </Card>
  );
}

// ───────────────────────── Complimentary plans ─────────────────────────

interface AdminSubscription { id: string; organizationId: string; organization: { id: string; name: string }; planId: string; status: string; source: string; renewalMode: string; interval: string | null; amountMinor: number | null; mode: string | null; currentPeriodStart: string | null; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean; note: string | null; createdAt: string }

function Grants({ o }: { o: Overview }) {
  const [email, setEmail] = useState("");
  const [planId, setPlanId] = useState(o.plans.find((p) => !p.isFree)?.id ?? "");
  const [days, setDays] = useState("30");
  const [note, setNote] = useState("");
  const grant = useAdminMutation((v: Record<string, unknown>) => api("/api/admin/billing/grants", { method: "POST", body: v }));
  const revoke = useAdminMutation((id: string) => api(`/api/admin/billing/grants/${id}/revoke`, { method: "POST" }));
  const list = useAdmin<{ items: AdminSubscription[] }>("/subscriptions?status=ACTIVE");
  const promos = list.data?.items.filter((s) => s.source === "PROMO") ?? [];
  return (
    <div className="space-y-4">
      <Card title="Give a complimentary plan">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            grant.mutate({ email, planId, days: Number(days), note }, { onSuccess: () => { setEmail(""); setNote(""); } });
          }}
        >
          <div className="w-[240px]"><Field label="Account email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <label className="space-y-1">
            <span className="block text-[12.5px] font-medium text-ink2">Plan</span>
            <select className={selectClass} value={planId} onChange={(e) => setPlanId(e.target.value)}>
              {o.plans.filter((p) => !p.isFree).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <div className="w-[90px]"><Field label="Days" inputMode="numeric" required value={days} onChange={(e) => setDays(e.target.value.replace(/[^0-9]/g, ""))} /></div>
          <div className="w-[260px]"><Field label="Reason (kept in the audit log)" required minLength={3} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <Button type="submit" disabled={grant.isPending}>Grant</Button>
        </form>
        <p className="mt-2 text-[12px] text-ink3">Not allowed while the organization has a paid plan. It ends on its own date and moves the account back to Free.</p>
        <ErrorText error={grant.error} />
      </Card>
      <Card title="Active complimentary plans">
        <ErrorText error={list.error ?? revoke.error} />
        {promos.length === 0 ? (
          <p className="text-[13px] text-ink3">None.</p>
        ) : (
          <ul className="divide-y divide-line2 text-[13px]">
            {promos.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="flex-1">
                  {s.organization.name} · {s.planId} until {fmtDate(s.currentPeriodEnd)}
                  {s.note && <span className="block text-[11.5px] text-ink3">{s.note}</span>}
                </span>
                <Button variant="danger" disabled={revoke.isPending} onClick={() => window.confirm(`End the complimentary plan for ${s.organization.name} now?`) && revoke.mutate(s.id)}>
                  End now
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

// ───────────────────────── Read-only lists ─────────────────────────

function Table({ head, rows, empty }: { head: string[]; rows: ReactNode[][]; empty: string }) {
  if (!rows.length) return <p className="text-[13px] text-ink3">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-[12.5px]">
        <thead className="text-[11px] text-ink3">
          <tr>{head.map((h) => <th key={h} className="pb-1 pr-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line2">
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className="py-1.5 pr-3 align-top">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusFilter({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <select aria-label="Status" className={selectClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">All</option>
      {options.map((s) => <option key={s} value={s}>{s.toLowerCase().replace(/_/g, " ")}</option>)}
    </select>
  );
}

function Subscriptions() {
  const [status, setStatus] = useState("");
  const q = useAdmin<{ items: AdminSubscription[] }>(`/subscriptions${status ? `?status=${status}` : ""}`);
  return (
    <Card title="Subscriptions" action={<StatusFilter value={status} onChange={setStatus} options={["INCOMPLETE", "ACTIVE", "PAST_DUE", "CANCELLED", "EXPIRED"]} />}>
      <ErrorText error={q.error} />
      <Table
        empty="No subscriptions."
        head={["Organization", "Plan", "Status", "Source", "Renewal", "Period", "Amount", "Mode"]}
        rows={(q.data?.items ?? []).map((s) => [
          s.organization.name,
          `${s.planId}${s.interval ? ` · ${s.interval.toLowerCase()}` : ""}`,
          <>{s.status.toLowerCase().replace(/_/g, " ")}{s.cancelAtPeriodEnd ? " (ends at period end)" : ""}</>,
          s.source.toLowerCase(),
          s.renewalMode.toLowerCase(),
          `${fmtDate(s.currentPeriodStart)} – ${fmtDate(s.currentPeriodEnd)}`,
          s.amountMinor != null ? formatMoney(s.amountMinor) : "—",
          s.mode?.toLowerCase() ?? "—",
        ])}
      />
    </Card>
  );
}

interface AdminPayment { id: string; organization: { name: string }; providerPaymentId: string; amountMinor: number; amountRefundedMinor: number; currency: string; status: string; method: string | null; mode: string; receiptNumber: string | null; failureReason: string | null; createdAt: string; refunds: { id: string; amountMinor: number; status: string }[] }

function Payments() {
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState("");
  const params = new URLSearchParams({ ...(status ? { status } : {}), ...(mode ? { mode } : {}) }).toString();
  const q = useAdmin<{ items: AdminPayment[] }>(`/payments${params ? `?${params}` : ""}`);
  return (
    <Card
      title="Payments and refunds"
      action={
        <span className="flex gap-2">
          <StatusFilter value={status} onChange={setStatus} options={["AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]} />
          <select aria-label="Mode" className={selectClass} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">Test and live</option>
            <option value="TEST">Test</option>
            <option value="LIVE">Live</option>
          </select>
        </span>
      }
    >
      <ErrorText error={q.error} />
      <Table
        empty="No payments."
        head={["Date", "Organization", "Amount", "Status", "Method", "Mode", "Receipt", "Razorpay payment"]}
        rows={(q.data?.items ?? []).map((p) => [
          fmtDate(p.createdAt),
          p.organization.name,
          <>
            {formatMoney(p.amountMinor, p.currency)}
            {p.amountRefundedMinor > 0 && <span className="block text-[11px] text-ink3">−{formatMoney(p.amountRefundedMinor)} refunded ({p.refunds.length})</span>}
          </>,
          <>{p.status.toLowerCase().replace(/_/g, " ")}{p.failureReason && <span className="block text-[11px] text-ink3">{p.failureReason}</span>}</>,
          p.method ?? "—",
          p.mode.toLowerCase(),
          p.receiptNumber ?? "—",
          <span key="ref" className="font-mono text-[11.5px]">{p.providerPaymentId}</span>,
        ])}
      />
      <p className="mt-3 text-[12px] text-ink3">Refunds are made in the Razorpay Dashboard. RankFix records them from Razorpay&apos;s webhooks; a full refund ends paid access when BILLING_REFUND_REVOKES_ACCESS is on.</p>
    </Card>
  );
}

function Webhooks() {
  const [status, setStatus] = useState("");
  const q = useAdmin<{ items: { id: string; eventId: string; eventType: string; status: string; attempts: number; error: string | null; receivedAt: string; processedAt: string | null }[] }>(`/webhooks${status ? `?status=${status}` : ""}`);
  return (
    <Card title="Webhook events" action={<StatusFilter value={status} onChange={setStatus} options={["RECEIVED", "PROCESSED", "IGNORED", "FAILED"]} />}>
      <ErrorText error={q.error} />
      <Table
        empty="No webhook events yet."
        head={["Received", "Event", "Status", "Attempts", "Error", "Event id"]}
        rows={(q.data?.items ?? []).map((w) => [
          new Date(w.receivedAt).toLocaleString("en-IN"),
          w.eventType,
          w.status.toLowerCase(),
          w.attempts,
          w.error ?? "—",
          <span key="id" className="font-mono text-[11.5px]">{w.eventId}</span>,
        ])}
      />
      <p className="mt-3 text-[12px] text-ink3">Failed events are retried automatically every 10 minutes, up to 6 attempts. Card, contact and bank details are removed before an event is stored.</p>
    </Card>
  );
}

function AuditLog() {
  const q = useAdmin<{ items: { id: string; actorUserId: string | null; organizationId: string | null; action: string; entityType: string; entityId: string; before: unknown; after: unknown; createdAt: string }[] }>("/audit-logs");
  return (
    <Card title="Billing audit log">
      <ErrorText error={q.error} />
      <Table
        empty="Nothing recorded yet."
        head={["When", "Action", "Entity", "Actor", "Change"]}
        rows={(q.data?.items ?? []).map((a) => [
          new Date(a.createdAt).toLocaleString("en-IN"),
          a.action,
          `${a.entityType} ${a.entityId}`,
          a.actorUserId ?? "system",
          <code key="change" className="block max-w-[420px] whitespace-pre-wrap break-all text-[11px] text-ink3">{a.before ? `${JSON.stringify(a.before)} → ` : ""}{a.after ? JSON.stringify(a.after) : ""}</code>,
        ])}
      />
    </Card>
  );
}

function Revenue({ o }: { o: Overview }) {
  const [mode, setMode] = useState<"TEST" | "LIVE">(o.status.mode);
  const q = useAdmin<{ mode: string; activePaidSubscriptions: number; activeByPlan: Record<string, number>; months: { month: string; grossMinor: number; refundedMinor: number; netMinor: number; payments: number }[] }>(`/revenue?mode=${mode}`);
  return (
    <Card
      title="Revenue"
      action={
        <select aria-label="Mode" className={selectClass} value={mode} onChange={(e) => setMode(e.target.value as "TEST" | "LIVE")}>
          <option value="LIVE">Live payments</option>
          <option value="TEST">Test payments</option>
        </select>
      }
    >
      <ErrorText error={q.error} />
      {q.data && (
        <div className="space-y-4">
          <p className="text-[13px]">
            Active paid subscriptions: <strong>{q.data.activePaidSubscriptions}</strong>
            {Object.entries(q.data.activeByPlan).map(([plan, n]) => <span key={plan} className="ml-3 text-ink2">{plan}: {n}</span>)}
          </p>
          <Table
            empty="No captured payments."
            head={["Month (UTC)", "Payments", "Gross", "Refunded", "Net"]}
            rows={q.data.months.map((m) => [
              new Date(m.month).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }),
              m.payments,
              formatMoney(m.grossMinor),
              formatMoney(m.refundedMinor),
              <strong key="net">{formatMoney(m.netMinor)}</strong>,
            ])}
          />
          <p className="text-[12px] text-ink3">Only payments Razorpay confirmed as captured are counted. Test and live payments are never mixed.</p>
        </div>
      )}
    </Card>
  );
}
