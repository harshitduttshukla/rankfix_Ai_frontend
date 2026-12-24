"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { BillingInterval, BillingOverview, Catalog, CheckoutSession, PaymentRow, Receipt, Usage, VerifyResult } from "@/lib/billing";

const base = ["billing"] as const;
const q = (organizationId?: string) => (organizationId ? `?organizationId=${encodeURIComponent(organizationId)}` : "");

/** Public plans and prices (no sign-in needed). */
export function usePlans() {
  return useQuery({ queryKey: [...base, "plans"], queryFn: () => api<Catalog>("/api/billing/plans"), staleTime: 60_000 });
}

export function useBillingOverview(organizationId?: string, enabled = true) {
  return useQuery({
    queryKey: [...base, "subscription", organizationId ?? ""],
    queryFn: () => api<BillingOverview>(`/api/billing/subscription${q(organizationId)}`),
    enabled,
    retry: false,
  });
}

/** Whether AI controls may be shown for this organization. False while loading or on any error. */
export function useAiAvailable(organizationId?: string) {
  const o = useBillingOverview(organizationId, Boolean(organizationId));
  return o.data?.aiAvailable === true;
}

export function useUsage(organizationId?: string) {
  return useQuery({ queryKey: [...base, "usage", organizationId ?? ""], queryFn: () => api<Usage>(`/api/billing/usage${q(organizationId)}`) });
}

export function usePayments(organizationId?: string, enabled = true) {
  return useQuery({
    queryKey: [...base, "payments", organizationId ?? ""],
    queryFn: () => api<{ items: PaymentRow[] }>(`/api/billing/payments${q(organizationId)}`).then((r) => r.items),
    enabled,
  });
}

export function useReceipt(paymentId: string) {
  return useQuery({ queryKey: [...base, "receipt", paymentId], queryFn: () => api<Receipt>(`/api/billing/payments/${paymentId}/receipt`) });
}

export interface CheckoutRequest {
  organizationId?: string;
  planId: string;
  interval: BillingInterval;
  autoRenew?: boolean;
}

export const createCheckout = (r: CheckoutRequest) =>
  api<CheckoutSession>(r.autoRenew ? "/api/billing/create-subscription" : "/api/billing/create-order", {
    method: "POST",
    body: { planId: r.planId, interval: r.interval, ...(r.organizationId ? { organizationId: r.organizationId } : {}) },
  });

export const createRenewal = (organizationId?: string, interval?: BillingInterval) =>
  api<CheckoutSession>("/api/billing/renew", { method: "POST", body: { ...(organizationId ? { organizationId } : {}), ...(interval ? { interval } : {}) } });

export const verifyPayment = (body: { razorpay_payment_id: string; razorpay_signature: string; razorpay_order_id?: string; razorpay_subscription_id?: string }) =>
  api<VerifyResult>("/api/billing/verify-payment", { method: "POST", body });

function useBillingAction<T>(fn: (v: T) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: base }) });
}

export const useCancelSubscription = (organizationId?: string) =>
  useBillingAction(() => api("/api/billing/cancel-subscription", { method: "POST", body: organizationId ? { organizationId } : {} }));

export const useResumeSubscription = (organizationId?: string) =>
  useBillingAction(() => api("/api/billing/resume-subscription", { method: "POST", body: organizationId ? { organizationId } : {} }));

export const useChangePlan = (organizationId?: string) =>
  useBillingAction((planId: string) => api("/api/billing/change-plan", { method: "POST", body: { planId, ...(organizationId ? { organizationId } : {}) } }));
