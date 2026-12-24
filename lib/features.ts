/**
 * AI features (analysis, drafts, the approval flow built on them) are unfinished, so customers never see them while this is
 * off: no landing-page claims, no buttons, no plan rows. Turn on only together with the backend's AI_FEATURES_ENABLED,
 * once the features are production-ready. The backend enforces access either way; this only controls what is shown.
 */
export const AI_FEATURES_ENABLED = process.env.NEXT_PUBLIC_AI_FEATURES_ENABLED === "true";
