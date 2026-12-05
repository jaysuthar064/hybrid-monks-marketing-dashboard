/**
 * The one place the demo's identity lives. Change it here and it changes everywhere:
 * sidebar, login, settings, report header, CSV filename and page titles.
 */
export const BRAND = {
  /** The agency this dashboard belongs to. */
  name: "Hybrid Monks",
  legalName: "Hybrid Monks",
  website: "https://hybridmonks.com",
  /** The product the dashboard is an instance of. */
  product: "MarketingHub",
  /** What the demo account is called in the account menu. */
  contactName: "Hybrid Monks",
  contactEmail: "hello@hybridmonks.com",
  /** Used by the AI summary copy and the demo generator's framing. */
  descriptor: "a digital marketing agency",
  timezone: "America/Los_Angeles",
  currency: "USD",
  dateFormat: "MMM d, yyyy",
  /** Prefix for the downloaded CSV. */
  fileSlug: "hybrid-monks-marketing",
} as const;
