import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, SupportEmail } from "@/components/landing/legal-page";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Delivery Policy · RankFix", alternates: { canonical: absoluteUrl("/digital-delivery") } };

export default function DigitalDeliveryPage() {
  return (
    <LegalPage title="Delivery Policy" uses={["supportEmail"]}>
      <p>RankFix is an online software service. Nothing is shipped: there are no physical goods and no delivery charges.</p>
      <h2>How a plan is delivered</h2>
      <ul>
        <li>A paid plan is delivered by switching on its limits in your RankFix account.</li>
        <li>It activates as soon as Razorpay confirms the payment, usually right after checkout. If confirmation is delayed, the plan activates automatically once it arrives.</li>
        <li>Your billing page shows the active plan, its period and a receipt for each payment.</li>
      </ul>
      <h2>If your plan does not activate</h2>
      <p>
        Check <Link href="/settings/billing">Settings → Billing</Link> first. If a payment was taken but the plan is not active after an hour, write to <SupportEmail /> with
        the Razorpay payment reference from your payment confirmation.
      </p>
    </LegalPage>
  );
}
