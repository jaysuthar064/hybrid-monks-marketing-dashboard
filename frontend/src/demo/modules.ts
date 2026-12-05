import type { Kpi, ModuleData, ModuleKey, SeriesPoint } from "@/lib/metrics";

type DemoModule = Omit<ModuleData, "period">;

/*
  DEMO DATA ONLY.
  Every figure in this file is invented for the Hybrid Monks demo. None of it is real
  performance data for Hybrid Monks or for any client. Pages that use it always show the
  "Demo data" badge.

  The numbers are generated deterministically, so the demo looks the same on every reload
  and on every machine. They are tuned to read as plausible-good, not spectacular: a demo
  that claims 12x ROAS invites scrutiny of the numbers instead of interest in the tool.
*/

function wave(days: number, base: number, amp: number, seed: number, growth = 0) {
  const at = (t: number) => {
    const weekly = Math.sin(((t + seed) * 2 * Math.PI) / 7) * amp * 0.6;
    const wobble = Math.sin(t * 1.7 + seed * 3.1) * amp * 0.4;
    return Math.max(0, base + weekly + wobble + base * growth * (t / 90));
  };
  // Previous period is the equal-length window immediately before the current one.
  return {
    previous: Array.from({ length: days }, (_, i) => at(i)),
    current: Array.from({ length: days }, (_, i) => at(i + days)),
  };
}

function datesEndingYesterday(days: number) {
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  end.setUTCDate(end.getUTCDate() - 1);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end);
    d.setUTCDate(end.getUTCDate() - (days - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

function points(days: number, s: { current: number[]; previous: number[] }, round = true): SeriesPoint[] {
  const dates = datesEndingYesterday(days);
  const r = (n: number) => (round ? Math.round(n) : Math.round(n * 100) / 100);
  return dates.map((date, i) => ({ date, current: r(s.current[i]), previous: r(s.previous[i]) }));
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const scale = (days: number) => days / 28;

function website(days: number): DemoModule {
  const sessions = wave(days, 468, 96, 2, 0.12);
  const cur = sum(sessions.current);
  const prev = sum(sessions.previous);
  const kpis: Kpi[] = [
    {
      key: "totalUsers",
      label: "Users",
      value: Math.round(cur * 0.74),
      previous: Math.round(prev * 0.75),
      format: "number",
      better: "up",
      note: "Users are counted once per period, so they are not a sum of daily figures.",
    },
    { key: "sessions", label: "Sessions", value: Math.round(cur), previous: Math.round(prev), format: "number", better: "up" },
    { key: "engagementRate", label: "Engagement rate", value: 0.634, previous: 0.609, format: "percent", better: "up" },
    {
      key: "keyEvents",
      label: "Strategy call requests",
      value: Math.round(cur * 0.0082),
      previous: Math.round(prev * 0.0076),
      format: "number",
      better: "up",
      note: "GA4's own key-event count. It is never added to Google Ads conversions or Meta leads.",
    },
  ];
  return {
    key: "website",
    platform: "Google Analytics 4",
    description: "Traffic and enquiries on hybridmonks.com.",
    kpis,
    chart: { title: "Sessions", label: "Sessions", format: "number", points: points(days, sessions) },
    table: {
      title: "Traffic by channel",
      columns: [
        { key: "channel", label: "Channel" },
        { key: "sessions", label: "Sessions", format: "number", align: "right" },
        { key: "engagementRate", label: "Engagement rate", format: "percent", align: "right" },
        { key: "keyEvents", label: "Call requests", format: "number", align: "right" },
      ],
      rows: [
        { channel: "Organic search", sessions: Math.round(cur * 0.38), engagementRate: 0.671, keyEvents: Math.round(cur * 0.0039) },
        { channel: "Paid search", sessions: Math.round(cur * 0.19), engagementRate: 0.588, keyEvents: Math.round(cur * 0.0018) },
        { channel: "Organic social", sessions: Math.round(cur * 0.16), engagementRate: 0.542, keyEvents: Math.round(cur * 0.0008) },
        { channel: "Direct", sessions: Math.round(cur * 0.14), engagementRate: 0.704, keyEvents: Math.round(cur * 0.0011) },
        { channel: "Referral", sessions: Math.round(cur * 0.09), engagementRate: 0.663, keyEvents: Math.round(cur * 0.0005) },
        { channel: "Email", sessions: Math.round(cur * 0.04), engagementRate: 0.728, keyEvents: Math.round(cur * 0.0001) },
      ],
    },
  };
}

function seo(days: number): DemoModule {
  const clicks = wave(days, 131, 27, 5, 0.04);
  const impressions = wave(days, 5240, 880, 5, 0.14);
  const c = sum(clicks.current);
  const p = sum(clicks.previous);
  const ic = sum(impressions.current);
  const ip = sum(impressions.previous);
  const queries: [string, number, number, number][] = [
    ["hybrid monks", 0.17, 0.382, 1.2],
    ["b2b marketing agency", 0.15, 0.024, 7.8],
    ["seo agency for saas", 0.13, 0.031, 6.1],
    ["paid media agency pricing", 0.11, 0.019, 9.4],
    ["marketing dashboard for clients", 0.08, 0.042, 4.3],
    ["fractional cmo services", 0.06, 0.016, 12.6],
  ];
  return {
    key: "seo",
    platform: "Google Search Console",
    description: "How hybridmonks.com appears in Google Search. Search Console reports in Pacific time.",
    kpis: [
      { key: "clicks", label: "Clicks", value: Math.round(c), previous: Math.round(p), format: "number", better: "up" },
      { key: "impressions", label: "Impressions", value: Math.round(ic), previous: Math.round(ip), format: "number", better: "up" },
      { key: "ctr", label: "Average CTR", value: c / ic, previous: p / ip, format: "percent", better: "up" },
      { key: "position", label: "Average position", value: 7.9, previous: 9.1, format: "decimal", better: "down" },
    ],
    chart: { title: "Search clicks", label: "Clicks", format: "number", points: points(days, clicks) },
    table: {
      title: "Top queries",
      columns: [
        { key: "query", label: "Query" },
        { key: "clicks", label: "Clicks", format: "number", align: "right" },
        { key: "impressions", label: "Impressions", format: "number", align: "right" },
        { key: "ctr", label: "CTR", format: "percent", align: "right" },
        { key: "position", label: "Position", format: "decimal", align: "right" },
      ],
      rows: queries.map(([query, share, ctr, position]) => {
        const qClicks = Math.round(c * share);
        return { query, clicks: qClicks, impressions: Math.round(qClicks / ctr), ctr, position };
      }),
    },
    notes: ["Google leaves anonymized queries out of query rows, so query totals are lower than site totals."],
  };
}

function googleAds(days: number): DemoModule {
  const spend = wave(days, 143, 24, 6, 0.04);
  const s = sum(spend.current);
  const sp = sum(spend.previous);
  const k = scale(days);
  // Deliberately the weak channel this period: conversions down, so cost per conversion is up.
  // A demo where every number improves reads as fabricated, and never shows the product
  // surfacing a problem - which is half of what the dashboard is for.
  const conv = 51 * k;
  const convPrev = 57 * k;
  const campaigns: [string, string, number, number, number][] = [
    ["Search: B2B marketing agency", "Enabled", 0.39, 0.064, 0.36],
    ["Search: SaaS SEO services", "Enabled", 0.28, 0.057, 0.3],
    ["Search: brand terms", "Enabled", 0.11, 0.183, 0.21],
    ["Performance Max: lead gen", "Enabled", 0.16, 0.022, 0.1],
    ["Search: fractional CMO", "Paused", 0.06, 0.031, 0.03],
  ];
  return {
    key: "google-ads",
    platform: "Google Ads API",
    description: "Google search and Performance Max results. Google reports in the ad account's own timezone.",
    kpis: [
      { key: "spend", label: "Spend", value: Math.round(s), previous: Math.round(sp), format: "currency", better: "neutral" },
      { key: "clicks", label: "Clicks", value: Math.round(1193 * k), previous: Math.round(1241 * k), format: "number", better: "up" },
      {
        key: "conversions",
        label: "Conversions",
        value: Math.round(conv),
        previous: Math.round(convPrev),
        format: "number",
        better: "up",
        note: "Google Ads' own Conversions column. Never added to Meta leads or GA4 key events.",
      },
      { key: "cpa", label: "Cost per conversion", value: s / conv, previous: sp / convPrev, format: "currency", better: "down" },
    ],
    chart: { title: "Daily spend", label: "Spend", format: "currency", points: points(days, spend, false) },
    table: {
      title: "Campaigns",
      columns: [
        { key: "name", label: "Campaign" },
        { key: "status", label: "Status" },
        { key: "spend", label: "Spend", format: "currency", align: "right" },
        { key: "ctr", label: "CTR", format: "percent", align: "right" },
        { key: "conversions", label: "Conversions", format: "number", align: "right" },
      ],
      rows: campaigns.map(([name, status, share, ctr, convShare]) => ({
        name,
        status,
        spend: Math.round(s * share),
        ctr,
        conversions: Math.round(conv * convShare),
      })),
    },
  };
}

function metaAds(days: number): DemoModule {
  const spend = wave(days, 97, 18, 3, 0.05);
  const s = sum(spend.current);
  const sp = sum(spend.previous);
  const k = scale(days);
  const campaigns: [string, string, number, number, number][] = [
    ["Lead form: free marketing audit", "Active", 0.42, 3.8, 0.45],
    ["Retargeting: site visitors", "Active", 0.24, 6.4, 0.27],
    ["Case study: SaaS client results", "Active", 0.21, 2.9, 0.18],
    ["Webinar: Q1 demand gen", "Paused", 0.13, 2.1, 0.1],
  ];
  return {
    key: "meta-ads",
    platform: "Meta Marketing API",
    description: "Facebook and Instagram ad results. Meta revises recent figures for up to 28 days.",
    kpis: [
      { key: "spend", label: "Spend", value: Math.round(s), previous: Math.round(sp), format: "currency", better: "neutral" },
      {
        key: "reach",
        label: "Reach",
        value: Math.round(31400 * k),
        previous: Math.round(29100 * k),
        format: "number",
        better: "up",
        note: "Reach counts unique people, so it comes from Meta for the whole period.",
      },
      { key: "linkClicks", label: "Link clicks", value: Math.round(1486 * k), previous: Math.round(1352 * k), format: "number", better: "up" },
      { key: "leads", label: "Leads", value: Math.round(71 * k), previous: Math.round(63 * k), format: "number", better: "up" },
    ],
    chart: { title: "Daily spend", label: "Spend", format: "currency", points: points(days, spend, false) },
    table: {
      title: "Campaigns",
      columns: [
        { key: "name", label: "Campaign" },
        { key: "status", label: "Status" },
        { key: "spend", label: "Spend", format: "currency", align: "right" },
        { key: "ctr", label: "Link CTR", format: "percent", align: "right" },
        { key: "leads", label: "Leads", format: "number", align: "right" },
      ],
      rows: campaigns.map(([name, status, share, ctr, leadShare]) => ({
        name,
        status,
        spend: Math.round(s * share),
        ctr: ctr / 100,
        leads: Math.round(71 * k * leadShare),
      })),
    },
  };
}

function social(days: number): DemoModule {
  const views = wave(days, 2140, 460, 1, 0.07);
  const v = sum(views.current);
  const vp = sum(views.previous);
  return {
    key: "social",
    platform: "LinkedIn, Instagram and Facebook",
    description: "Organic performance of the Hybrid Monks social accounts. Paid results stay on the Meta Ads page.",
    kpis: [
      { key: "liImpressions", label: "LinkedIn impressions", value: Math.round(v), previous: Math.round(vp), format: "number", better: "up" },
      { key: "liFollowers", label: "LinkedIn followers", value: 6842, previous: 6613, format: "number", better: "up" },
      { key: "igFollowers", label: "Instagram followers", value: 3127, previous: 3058, format: "number", better: "up" },
      {
        key: "igProfileViews",
        label: "Instagram profile views",
        value: null,
        previous: null,
        format: "number",
        better: "up",
        unavailable: "Instagram stopped providing this metric in January 2025.",
      },
    ],
    chart: { title: "LinkedIn impressions", label: "Impressions", format: "number", points: points(days, views) },
    table: {
      title: "Recent posts",
      columns: [
        { key: "platform", label: "Platform" },
        { key: "post", label: "Post" },
        { key: "views", label: "Views", format: "number", align: "right" },
        { key: "interactions", label: "Interactions", format: "number", align: "right" },
      ],
      rows: [
        { platform: "LinkedIn", post: "Why we stopped reporting impressions to clients", views: 14280, interactions: 612 },
        { platform: "LinkedIn", post: "Teardown: a $40k/mo paid search account", views: 9140, interactions: 388 },
        { platform: "Instagram", post: "Behind the dashboard we build for clients", views: 5260, interactions: 274 },
        { platform: "Facebook", post: "We're hiring: senior paid media strategist", views: 2180, interactions: 73 },
      ],
    },
    notes: [
      "Instagram replaced impressions with views in 2025, so this dashboard reports views.",
      "An unavailable metric is shown as “Not available”, never as zero.",
    ],
  };
}

function email(days: number): DemoModule {
  const opens = wave(days, 164, 108, 4, 0);
  const k = scale(days);
  const sent = Math.round(8430 * k);
  const sentPrev = Math.round(7960 * k);
  return {
    key: "email",
    platform: "Mailchimp",
    description: "Campaign results from the Hybrid Monks newsletter audience.",
    kpis: [
      { key: "sent", label: "Emails sent", value: sent, previous: sentPrev, format: "number", better: "up" },
      {
        key: "openRate",
        label: "Open rate",
        value: 0.418,
        previous: 0.397,
        format: "percent",
        better: "up",
        note: "Includes Apple Mail Privacy Protection opens, as Mailchimp reports them.",
      },
      { key: "clickRate", label: "Click rate", value: 0.029, previous: 0.036, format: "percent", better: "up" },
      { key: "unsubscribes", label: "Unsubscribes", value: Math.round(24 * k), previous: Math.round(31 * k), format: "number", better: "down" },
    ],
    chart: { title: "Unique opens", label: "Opens", format: "number", points: points(days, opens) },
    table: {
      title: "Campaigns",
      columns: [
        { key: "title", label: "Campaign" },
        { key: "sent", label: "Sent", format: "number", align: "right" },
        { key: "openRate", label: "Open rate", format: "percent", align: "right" },
        { key: "clickRate", label: "Click rate", format: "percent", align: "right" },
      ],
      rows: [
        { title: "The Monthly Brief: attribution after cookies", sent: 2890, openRate: 0.441, clickRate: 0.034 },
        { title: "Case study: 3x pipeline in two quarters", sent: 2810, openRate: 0.408, clickRate: 0.029 },
        { title: "Webinar invite: Q1 demand gen planning", sent: 2730, openRate: 0.404, clickRate: 0.03 },
      ],
    },
  };
}

const builders: Record<ModuleKey, (days: number) => DemoModule> = {
  website,
  seo,
  "google-ads": googleAds,
  "meta-ads": metaAds,
  social,
  email,
};

export function getDemoModule(key: ModuleKey, days: number): DemoModule {
  return builders[key](days);
}
