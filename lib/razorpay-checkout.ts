/**
 * Razorpay Standard Checkout. The server creates the order or subscription and returns only the public key id;
 * the secret never reaches the browser. The result of checkout is never trusted on its own: the signature goes back
 * to the server (POST /api/billing/verify-payment), which verifies it, fetches the payment from Razorpay and only then
 * grants the plan. A webhook confirms the same payment independently if the browser closes first.
 */
import { verifyPayment } from "@/hooks/use-billing";
import type { CheckoutSession, VerifyResult } from "./billing";

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_signature: string;
  razorpay_order_id?: string;
  razorpay_subscription_id?: string;
}

interface RazorpayInstance {
  open(): void;
  on(event: "payment.failed", cb: (r: { error?: { description?: string } }) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Checkout runs in the browser only"));
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error("Could not load the payment window. Check your connection or ad blocker and try again."));
    };
    document.head.append(s);
  });
  return loading;
}

/**
 * The server re-checks the payment with Razorpay on every call, so asking again a few times covers a payment that is
 * captured a moment after checkout closes, even when no webhook can reach this server (local testing).
 */
async function verifyUntilSettled(body: Parameters<typeof verifyPayment>[0]): Promise<VerifyResult> {
  let result = await verifyPayment(body);
  for (const wait of [2000, 3000, 5000, 10_000, 20_000]) {
    if (result.status !== "pending") return result;
    await new Promise((r) => setTimeout(r, wait));
    result = await verifyPayment(body);
  }
  return result;
}

export type CheckoutOutcome = VerifyResult | { status: "dismissed"; lastError?: string };

/** Opens Razorpay Checkout for a server-created session and resolves once the server has checked the result. */
export async function openCheckout(session: CheckoutSession): Promise<CheckoutOutcome> {
  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("The payment window is unavailable. Please try again.");

  return new Promise<CheckoutOutcome>((resolve, reject) => {
    let lastError: string | undefined;
    const rzp = new Razorpay({
      key: session.keyId,
      name: "RankFix",
      description: session.description,
      currency: session.currency,
      ...(session.kind === "order" ? { order_id: session.orderId, amount: session.amountMinor } : { subscription_id: session.subscriptionId }),
      prefill: { email: session.prefill.email },
      notes: { plan: session.planId },
      theme: { color: "#059669" },
      modal: {
        // Closing the window is not a failure: no money moves until a payment is captured.
        ondismiss: () => resolve({ status: "dismissed", lastError }),
      },
      handler: (r: RazorpaySuccess) => {
        verifyUntilSettled({
          razorpay_payment_id: r.razorpay_payment_id,
          razorpay_signature: r.razorpay_signature,
          ...(r.razorpay_order_id ? { razorpay_order_id: r.razorpay_order_id } : {}),
          ...(r.razorpay_subscription_id ? { razorpay_subscription_id: r.razorpay_subscription_id } : {}),
        }).then(resolve, reject);
      },
    });
    // Razorpay keeps the window open so the customer can retry with another method; remember the reason for the UI.
    rzp.on("payment.failed", (r) => {
      lastError = r.error?.description;
    });
    rzp.open();
  });
}
