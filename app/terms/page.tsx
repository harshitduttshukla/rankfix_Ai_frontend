import type { Metadata } from "next";
import Link from "next/link";
import { Business, LegalPage, Ph, SupportEmail } from "@/components/landing/legal-page";
import { LEGAL } from "@/lib/legal";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service · RankFix", alternates: { canonical: absoluteUrl("/terms") } };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" uses={["businessName", "supportEmail", "governingLaw"]}>
      <p>
        These terms apply to RankFix, a web service operated by <Business />. By creating an account or buying a plan you agree to them. If you use RankFix for an
        organisation, you confirm you may accept these terms for it.
      </p>
      <h2>The service</h2>
      <p>
        RankFix audits public websites, reads Google Search Console data you connect with read-only access, and shows pages that may be worth improving. It never edits
        your website. Results are information to help you decide; RankFix does not guarantee rankings, traffic or clicks.
      </p>
      <h2>Accounts</h2>
      <p>Keep your sign-in details private. You are responsible for activity in your account. Only crawl and audit websites you own or are allowed to test.</p>
      <h2>Plans and payment</h2>
      <ul>
        <li>The Free plan costs nothing and has no time limit. Paid plans (Basic, Pro and Agency) raise usage limits. Current prices and limits are on the <Link href="/#pricing">pricing section</Link>.</li>
        <li>Prices are in Indian rupees (INR). Payments are processed by Razorpay; we never receive your full card or bank details.</li>
        <li>A plan is paid for one month or one year at a time. Unless you choose automatic renewal, it does not renew by itself; you can renew from your billing page.</li>
        <li>With automatic renewal, the same price is charged at the start of each period until you cancel.</li>
        <li>Monthly limits reset on the 1st of each month (UTC), on yearly plans too.</li>
        <li>An upgrade starts immediately for a full new period; the unused part of the earlier plan is not credited. A downgrade takes effect at the end of the paid period.</li>
        <li>Price changes apply to new purchases and renewals, never to a period you have already paid for.</li>
      </ul>
      <p>
        Cancellation and refunds are covered by the <Link href="/cancellation-policy">Cancellation policy</Link> and the <Link href="/refund-policy">Refund policy</Link>.
      </p>
      <h2>When a paid plan ends</h2>
      <p>Your account moves to the Free plan and your data is kept. Anything above the Free limits keeps working as it is, but you can&rsquo;t add more until you are within the limits or upgrade.</p>
      <h2>Acceptable use</h2>
      <p>Don&rsquo;t use RankFix to break the law, overload or attack websites, get around usage limits, or access data you are not allowed to. We may suspend accounts that do.</p>
      <h2>Availability and liability</h2>
      <p>
        We work to keep RankFix available and accurate but provide it as is, without a guarantee that it will always be available or error-free. <Ph label="limitation of liability terms" />
      </p>
      <h2>Changes</h2>
      <p>We may update these terms. The date above shows the latest version. Significant changes will be shown in the app before they apply.</p>
      <h2>Law and disputes</h2>
      <p>
        <Ph value={LEGAL.governingLaw} label="governing law and jurisdiction" />
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms: <SupportEmail />.
      </p>
    </LegalPage>
  );
}
