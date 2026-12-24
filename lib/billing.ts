/**
 * Billing types and formatting. Plans, prices and limits always come from the API (GET /api/billing/plans):
 * nothing here hardcodes a price. Amounts are integers in paise; they are divided by 100 only for display.
 */

export type BillingInterval = "MONTH" | "YEAR";
export type FeatureKind = "LIMIT" | "QUOTA" | "CAP" | "FLAG";

export interface PlanPrice {
  priceId: string;
  amountMinor: number;
  currency: string;
}

export interface PublicFeature {
  key: string;
  name: string;
  description: string;
  kind: FeatureKind;
  unit: string;
  resetInterval: "NONE" | "MONTH";
}

export interface PublicPlan {
  id: string;
  name: string;
  tagline: string | null;
  description: string | null;
  isFree: boolean;
  highlighted: boolean;
  prices: Record<BillingInterval, PlanPrice | null>;
  features: Record<string, { included: boolean; limit: number | null }>;
}

export interface CheckoutAvailability {
  enabled: boolean;
  autoRenewEnabled: boolean;
  mode: "TEST" | "LIVE";
  message: string | null;
}

export interface Catalog {
  currency: string;
  features: PublicFeature[];
  plans: PublicPlan[];
  checkout: CheckoutAvailability;
}

export type SubscriptionStatus = "INCOMPLETE" | "ACTIVE" | "PAST_DUE" | "CANCELLED" | "EXPIRED";

export interface BillingOverview {
  organization: { id: string; name: string; role: "OWNER" | "ADMIN" | "EDITOR" | "VIEWER" };
  billing: { enabled: boolean; reason: string | null; autoRenewEnabled: boolean; mode: "TEST" | "LIVE"; currency: string; message: string | null };
  plan: { id: string; name: string; isFree: boolean; rank: number };
  subscription: null | {
    id: string;
    status: SubscriptionStatus;
    source: "PURCHASE" | "PROMO";
    renewalMode: "MANUAL" | "AUTO";
    interval: BillingInterval | null;
    amountMinor: number | null;
    currency: string | null;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    graceUntil: string | null;
    cancelAtPeriodEnd: boolean;
    scheduledPlan: { id: string; name: string } | null;
    renewableFrom: string | null;
  };
  /** False until AI features are finished and the plan includes them. While false, no AI control is shown. */
  aiAvailable: boolean;
  features: { key: string; name: string; kind: FeatureKind; unit: string; usable: boolean; limit: number | null; resetInterval: "NONE" | "MONTH" }[];
}

export interface UsageItem {
  key: string;
  name: string;
  kind: FeatureKind;
  unit: string;
  resetInterval: "NONE" | "MONTH";
  usable: boolean;
  limit: number | null;
  used: number;
  remaining: number | null;
  overLimit: boolean;
}

export interface Usage {
  periodStart: string;
  periodEnd: string;
  items: UsageItem[];
}

export interface PaymentRow {
  id: string;
  createdAt: string;
  amountMinor: number;
  currency: string;
  status: "AUTHORIZED" | "CAPTURED" | "FAILED" | "REFUNDED" | "PARTIALLY_REFUNDED";
  method: string | null;
  amountRefundedMinor: number;
  receiptNumber: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  failureReason: string | null;
  mode: "TEST" | "LIVE";
  planName: string | null;
  interval: BillingInterval | null;
}

export interface Receipt {
  receiptNumber: string;
  issuedAt: string;
  billedTo: string;
  seller: { name: string | null; email: string | null; address: string | null; gstin: string | null };
  isTaxInvoice: boolean;
  description: string;
  periodStart: string | null;
  periodEnd: string | null;
  amountMinor: number;
  amountRefundedMinor: number;
  currency: string;
  status: PaymentRow["status"];
  paymentReference: string;
  mode: "TEST" | "LIVE";
}

/** What the server returns to open Razorpay Checkout. The amount is the server's; the client never sends one. */
export interface CheckoutSession {
  kind: "order" | "subscription";
  keyId: string;
  orderId?: string;
  subscriptionId?: string;
  amountMinor: number;
  currency: string;
  planId: string;
  planName: string;
  interval: BillingInterval;
  purpose: "NEW" | "RENEWAL" | "UPGRADE";
  autoRenew: boolean;
  description: string;
  prefill: { email: string };
}

export type VerifyResult = { status: "active"; subscriptionId?: string; alreadyProcessed?: boolean } | { status: "pending" } | { status: "failed"; message: string };

/** ₹999 or ₹1,234.50 in Indian digit grouping. */
export function formatMoney(amountMinor: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

/**
 * Real saving of a yearly price against twelve monthly payments, from the two live prices. Rounded down, so the
 * percentage shown is never larger than the actual saving. Null when yearly is not cheaper.
 */
export function yearlySaving(plan: PublicPlan): { amountMinor: number; percent: number } | null {
  const m = plan.prices.MONTH?.amountMinor;
  const y = plan.prices.YEAR?.amountMinor;
  if (!m || !y) return null;
  const twelve = m * 12;
  const saved = twelve - y;
  if (saved <= 0) return null;
  return { amountMinor: saved, percent: Math.floor((saved * 100) / twelve) };
}

const intFmt = new Intl.NumberFormat("en-IN");

/** "10 projects", "60 audits a month", "Up to 500 pages", "Included". */
export function describeLimit(f: Pick<PublicFeature, "kind" | "unit">, limit: number | null): string {
  if (f.kind === "FLAG") return "Included";
  if (limit == null) return "—";
  const n = intFmt.format(limit);
  if (f.kind === "QUOTA") return `${n} ${f.unit} a month`;
  if (f.kind === "CAP") return `Up to ${n} ${f.unit}`;
  return `${n} ${f.unit}`;
}

export const intervalLabel = (i: BillingInterval | null) => (i === "YEAR" ? "Yearly" : i === "MONTH" ? "Monthly" : "—");

export const fmtDate = (s: string | null | undefined) =>
  s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
