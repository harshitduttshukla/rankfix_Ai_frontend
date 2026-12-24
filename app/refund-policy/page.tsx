import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Ph, SupportEmail } from "@/components/landing/legal-page";
import { LEGAL } from "@/lib/legal";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Refund Policy · RankFix", alternates: { canonical: absoluteUrl("/refund-policy") } };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund Policy" uses={["supportEmail", "refundTerms"]}>
      <h2>When you can get a refund</h2>
      <p>
        <Ph value={LEGAL.refundTerms} label="refund eligibility, refund window and exceptions" />
      </p>
      <h2>Things that apply to every plan</h2>
      <ul>
        <li>The Free plan is free, so there is nothing to refund.</li>
        <li>Cancelling stops future renewals; it does not by itself refund the current period. See the <Link href="/cancellation-policy">Cancellation policy</Link>.</li>
        <li>When you upgrade, the new plan starts at once for a full period. The unused part of the old plan is not credited automatically.</li>
        <li>A failed payment does not take money. If your bank shows a debit for a failed attempt, it is normally reversed by your bank or Razorpay.</li>
      </ul>
      <h2>How refunds are paid</h2>
      <p>
        Approved refunds are made through Razorpay to the method you paid with. How long it takes to show in your account depends on your bank or card issuer. If a full
        refund is made, the paid plan ends and your account moves to Free; your data is kept.
      </p>
      <h2>Asking for a refund</h2>
      <p>
        Write to <SupportEmail /> from your account email with the receipt number from your billing page.
      </p>
    </LegalPage>
  );
}
