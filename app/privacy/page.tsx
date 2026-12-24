import type { Metadata } from "next";
import { Business, LegalPage, Ph, SupportEmail } from "@/components/landing/legal-page";
import { AI_FEATURES_ENABLED } from "@/lib/features";
import { LEGAL } from "@/lib/legal";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy · RankFix", alternates: { canonical: absoluteUrl("/privacy") } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" uses={["businessName", "supportEmail", "hostingProviders", "dataRetention", "grievanceOfficer"]}>
      <p>
        This policy explains what RankFix, operated by <Business />, collects and why.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account:</strong> your email address, name if you give one, and your password stored only as a secure hash.</li>
        <li><strong>Websites you add:</strong> their addresses and the public pages RankFix crawls and audits.</li>
        <li><strong>Search Console:</strong> if you connect it, read-only performance data (queries, pages, clicks, impressions, positions). The access token is stored encrypted.</li>
        <li><strong>Payments:</strong> the plan, amount, status, dates and Razorpay&rsquo;s payment and order references. Card, UPI and bank details are entered on Razorpay&rsquo;s checkout and never reach us.</li>
        <li><strong>Free page check:</strong> the address you check and the resulting report.</li>
        <li><strong>Security logs:</strong> sign-in and account actions, with IP address and browser, to keep accounts safe.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We use only the cookies needed to keep you signed in and to protect forms against cross-site requests. We do not use advertising cookies.</p>
      <h2>Who processes data for us</h2>
      <ul>
        <li>Razorpay, to take payments.</li>
        <li>Google, when you connect Search Console.</li>
        {AI_FEATURES_ENABLED && <li>An AI model provider, only for pages you choose to analyse.</li>}
        <li>
          Hosting: <Ph value={LEGAL.hostingProviders} label="hosting providers" />
        </li>
      </ul>
      <p>We do not sell your data.</p>
      <h2>How long we keep it</h2>
      <p>
        <Ph value={LEGAL.dataRetention} label="data retention periods" /> Payment records may need to be kept longer where the law requires it.
      </p>
      <h2>Your choices</h2>
      <p>
        You can disconnect Search Console at any time in Settings. To access, correct or delete your data, write to <SupportEmail />.
      </p>
      <h2>Grievance officer</h2>
      <p>
        <Ph value={LEGAL.grievanceOfficer} label="grievance officer name and contact" />
      </p>
    </LegalPage>
  );
}
