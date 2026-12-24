/**
 * Business details for the legal pages. Nothing here is invented: every value comes from the environment, and a missing
 * one is shown as a visible [placeholder] with a notice that the page is incomplete. Fill these in before applying for
 * live payments (Razorpay reviews these pages). Have a lawyer review the final text.
 */
const v = (s: string | undefined) => (s && s.trim() ? s.trim() : null);

export const LEGAL = {
  businessName: v(process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME),
  supportEmail: v(process.env.NEXT_PUBLIC_SUPPORT_EMAIL),
  supportPhone: v(process.env.NEXT_PUBLIC_SUPPORT_PHONE),
  address: v(process.env.NEXT_PUBLIC_BUSINESS_ADDRESS),
  grievanceOfficer: v(process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER),
  governingLaw: v(process.env.NEXT_PUBLIC_GOVERNING_LAW),
  hostingProviders: v(process.env.NEXT_PUBLIC_HOSTING_PROVIDERS),
  dataRetention: v(process.env.NEXT_PUBLIC_DATA_RETENTION),
  /** The refund terms are a business decision: eligibility, the window, and exceptions. Set them; they are not guessed. */
  refundTerms: v(process.env.NEXT_PUBLIC_REFUND_TERMS),
  updated: v(process.env.NEXT_PUBLIC_LEGAL_UPDATED),
};

export type LegalKey = keyof typeof LEGAL;

export const missingLegal = (keys: LegalKey[]) => keys.filter((k) => !LEGAL[k]);

export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/cancellation-policy", label: "Cancellation" },
  { href: "/digital-delivery", label: "Delivery" },
  { href: "/contact", label: "Contact" },
];
