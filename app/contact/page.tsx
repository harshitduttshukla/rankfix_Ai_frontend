import type { Metadata } from "next";
import { Business, LegalPage, Ph, SupportEmail } from "@/components/landing/legal-page";
import { LEGAL } from "@/lib/legal";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Contact · RankFix", alternates: { canonical: absoluteUrl("/contact") } };

export default function ContactPage() {
  return (
    <LegalPage title="Contact us" uses={["businessName", "supportEmail", "address", "supportPhone", "grievanceOfficer"]}>
      <p>
        RankFix is operated by <Business />.
      </p>
      <ul>
        <li>
          Email: <SupportEmail />
        </li>
        <li>
          Phone: <Ph value={LEGAL.supportPhone} label="support phone number" />
        </li>
        <li>
          Address: <Ph value={LEGAL.address} label="registered business address" />
        </li>
        <li>
          Grievance officer: <Ph value={LEGAL.grievanceOfficer} label="grievance officer name and contact" />
        </li>
      </ul>
      <p>For billing questions, include the receipt number from your billing page.</p>
    </LegalPage>
  );
}
