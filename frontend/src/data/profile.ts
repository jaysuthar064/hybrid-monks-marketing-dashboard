import { BRAND } from "@/demo/brand";

export type ClientProfile = {
  clientName: string;
  companyName: string;
  websiteUrl: string | null;
  timezone: string;
  reportingCurrency: string;
  dateFormat: string;
};

export type IntegrationStatus = {
  provider: string;
  label: string;
  accountName: string | null;
  status: "not_connected" | "connected" | "error" | "expired" | "paused";
  lastSuccessAt: string | null;
  statusMessage: string | null;
};

export const PLATFORMS: { provider: string; label: string }[] = [
  { provider: "ga4", label: "Google Analytics 4" },
  { provider: "search_console", label: "Google Search Console" },
  { provider: "google_ads", label: "Google Ads" },
  { provider: "meta_ads", label: "Meta Ads" },
  { provider: "instagram", label: "Instagram" },
  { provider: "facebook", label: "Facebook Page" },
  { provider: "linkedin", label: "LinkedIn Page" },
  { provider: "mailchimp", label: "Mailchimp" },
];

export const DEFAULT_PROFILE: ClientProfile = {
  clientName: BRAND.name,
  companyName: BRAND.legalName,
  websiteUrl: BRAND.website,
  timezone: BRAND.timezone,
  reportingCurrency: BRAND.currency,
  dateFormat: BRAND.dateFormat,
};

export async function fetchClientProfile(): Promise<{ profile: ClientProfile; fromDatabase: boolean }> {
  return { profile: DEFAULT_PROFILE, fromDatabase: false };
}

/** Hours ago, as an ISO string, so the demo's sync times always look recent. */
function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}

/**
 * Demo connection statuses. Most are healthy; one is deliberately left in an "expired" state
 * so the demo shows how the product surfaces a broken connection rather than hiding it.
 * That stays consistent with the data: its last sync succeeded, so its figures are still shown.
 */
export async function fetchIntegrationStatuses(): Promise<IntegrationStatus[]> {
  const rows: Record<string, Partial<IntegrationStatus>> = {
    ga4: { accountName: "hybridmonks.com - GA4", status: "connected", lastSuccessAt: hoursAgo(5) },
    search_console: { accountName: "sc-domain:hybridmonks.com", status: "connected", lastSuccessAt: hoursAgo(11) },
    google_ads: { accountName: "Hybrid Monks (472-118-9043)", status: "connected", lastSuccessAt: hoursAgo(5) },
    meta_ads: { accountName: "Hybrid Monks Ads", status: "connected", lastSuccessAt: hoursAgo(6) },
    instagram: { accountName: "@hybridmonks", status: "connected", lastSuccessAt: hoursAgo(6) },
    facebook: { accountName: "Hybrid Monks", status: "connected", lastSuccessAt: hoursAgo(6) },
    linkedin: {
      accountName: "Hybrid Monks",
      status: "expired",
      lastSuccessAt: hoursAgo(74),
      statusMessage: "LinkedIn access tokens expire every 60 days. Reconnect to resume syncing.",
    },
    mailchimp: { accountName: "Hybrid Monks Newsletter", status: "connected", lastSuccessAt: hoursAgo(9) },
  };

  return PLATFORMS.map(({ provider, label }) => ({
    provider,
    label,
    accountName: null,
    status: "not_connected",
    lastSuccessAt: null,
    statusMessage: null,
    ...rows[provider],
  }));
}

export async function savePreferences(
  _prefs: Pick<ClientProfile, "timezone" | "reportingCurrency" | "dateFormat">,
): Promise<{ error?: string }> {
  // The demo has no database. Preferences change on screen but are not persisted.
  return {};
}
