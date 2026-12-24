import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, SupportEmail } from "@/components/landing/legal-page";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Cancellation Policy · RankFix", alternates: { canonical: absoluteUrl("/cancellation-policy") } };

export default function CancellationPolicyPage() {
  return (
    <LegalPage title="Cancellation Policy" uses={["supportEmail"]}>
      <h2>Cancelling a paid plan</h2>
      <p>
        An owner or admin of the account can cancel at any time from <Link href="/settings/billing">Settings → Billing</Link>. No email or call is needed.
      </p>
      <ul>
        <li>Your plan stays active until the end of the period you have paid for.</li>
        <li>With automatic renewal, cancelling stops all future charges. Razorpay is told to end the mandate at the end of the period.</li>
        <li>Without automatic renewal there is nothing to stop: the plan simply ends unless you renew it.</li>
        <li>Until the period ends you can change your mind and keep the plan (for plans without automatic renewal).</li>
      </ul>
      <h2>What happens at the end</h2>
      <p>
        Your account moves to the Free plan. Your projects, websites, audits and Search Console data are kept. Anything above the Free limits keeps working as it is, but
        you can&rsquo;t add more until you are within the limits or choose a paid plan again.
      </p>
      <h2>Switching to a smaller plan</h2>
      <p>A downgrade is a scheduled change: you keep the current plan until the paid period ends, then the smaller plan starts.</p>
      <h2>Refunds</h2>
      <p>
        Cancelling does not by itself refund the current period. See the <Link href="/refund-policy">Refund policy</Link>.
      </p>
      <h2>Help</h2>
      <p>
        Problems cancelling? Write to <SupportEmail />.
      </p>
    </LegalPage>
  );
}
