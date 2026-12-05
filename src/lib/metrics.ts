export type Format = "number" | "currency" | "percent" | "decimal";

export type ModuleKey = "website" | "seo" | "google-ads" | "meta-ads" | "social" | "email";

export type Kpi = {
  key: string;
  label: string;
  /** null means the platform does not provide this figure. It is never shown as 0. */
  value: number | null;
  previous: number | null;
  format: Format;
  /** Which direction is good news. Average search position improves as it falls; spend is neither. */
  better: "up" | "down" | "neutral";
  unavailable?: string;
  note?: string;
};

/** previous is null where the comparison period has no matching day (months differ in length). */
export type SeriesPoint = { date: string; current: number; previous: number | null };

export type TableColumn = { key: string; label: string; format?: Format; align?: "left" | "right" };

export type TableRow = Record<string, string | number | null>;

export type ModuleData = {
  key: ModuleKey;
  /** Where live figures come from, e.g. "Google Analytics 4". */
  platform: string;
  description: string;
  kpis: Kpi[];
  /** Optional: campaign-based channels such as email have no meaningful daily series. */
  chart?: { title: string; label: string; format: Format; points: SeriesPoint[] };
  /** When live data was last synced from the provider. */
  syncedAt?: string | null;
  /** The period shown and what it is compared with. */
  period: { label: string; compareLabel: string; start: string; end: string };
  table: { title: string; columns: TableColumn[]; rows: TableRow[] };
  notes?: string[];
};

export type RangeKey = "last-month" | "this-month" | "7d" | "28d" | "90d";

export type Range = { key: RangeKey; label: string; kind: "rolling" | "month"; days?: number };

// Calendar months first: the client reviews performance month over month.
export const RANGES: Range[] = [
  { key: "last-month", label: "Last month", kind: "month" },
  { key: "this-month", label: "This month", kind: "month" },
  { key: "7d", label: "Last 7 days", kind: "rolling", days: 7 },
  { key: "28d", label: "Last 28 days", kind: "rolling", days: 28 },
  { key: "90d", label: "Last 90 days", kind: "rolling", days: 90 },
];

export function parseRange(value: string | string[] | undefined): Range {
  return RANGES.find((r) => r.key === value) ?? RANGES[0];
}

/** A reporting period and the period it is compared with. Dates are YYYY-MM-DD, inclusive. */
export type Window = {
  start: string;
  end: string;
  prevStart: string;
  prevEnd: string;
  days: number;
  /** e.g. "October 2026" or "Last 28 days" */
  label: string;
  /** e.g. "September 2026" or "the previous 28 days" */
  compareLabel: string;
};

const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const shiftDay = (iso: string, n: number) => {
  const d = asDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const monthStart = (iso: string) => `${iso.slice(0, 8)}01`;
const monthEnd = (iso: string) => {
  const d = asDate(monthStart(iso));
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
};
const daysBetween = (a: string, b: string) => Math.round((asDate(b).getTime() - asDate(a).getTime()) / 86_400_000) + 1;
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => asDate(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...o });
const monthName = (iso: string) => fmt(iso, { month: "long", year: "numeric" });

export const longDay = (iso: string) => fmt(iso, { month: "short", day: "numeric", year: "numeric" });

/**
 * Resolves a range against the latest complete day a source has reported.
 * Months are calendar months; "this month" is compared with the same days of the month before.
 */
export function resolveWindow(range: Range, latest: string): Window {
  if (range.kind === "rolling") {
    const n = range.days ?? 28;
    const start = shiftDay(latest, -(n - 1));
    const prevEnd = shiftDay(start, -1);
    return {
      start,
      end: latest,
      prevStart: shiftDay(prevEnd, -(n - 1)),
      prevEnd,
      days: n,
      label: range.label,
      compareLabel: `the previous ${n} days`,
    };
  }
  if (range.key === "this-month") {
    const start = monthStart(latest);
    const days = daysBetween(start, latest);
    const prevStart = monthStart(shiftDay(start, -1));
    const prevEnd = [shiftDay(prevStart, days - 1), monthEnd(prevStart)].sort()[0];
    return {
      start,
      end: latest,
      prevStart,
      prevEnd,
      days,
      label: `${fmt(start, { month: "long" })} 1 to ${fmt(latest, { day: "numeric" })}`,
      compareLabel: `${fmt(prevStart, { month: "long" })} 1 to ${fmt(prevEnd, { day: "numeric" })}`,
    };
  }
  // Last month: the latest complete calendar month.
  const end = latest === monthEnd(latest) ? latest : shiftDay(monthStart(latest), -1);
  const start = monthStart(end);
  const prevEnd = shiftDay(start, -1);
  const prevStart = monthStart(prevEnd);
  return { start, end, prevStart, prevEnd, days: daysBetween(start, end), label: monthName(start), compareLabel: monthName(prevStart) };
}

/** Which parts of a window a source can cover, given the first day it has data for. */
export function coverage(w: Window, earliest: string) {
  return {
    current: earliest <= w.end,
    currentPartial: earliest > w.start && earliest <= w.end,
    previous: earliest <= w.prevStart,
  };
}

/** Applies coverage to KPIs: no data means "not available", never zero. */
export function applyCoverage(kpis: Kpi[], w: Window, earliest: string, source: string): { kpis: Kpi[]; notes: string[] } {
  const cov = coverage(w, earliest);
  const notes: string[] = [];
  if (cov.currentPartial) notes.push(`${source} data starts on ${longDay(earliest)}, so this period is only partly covered.`);
  if (!cov.previous && cov.current) notes.push(`${source} has no data for ${w.compareLabel}, so there is no comparison.`);
  return {
    notes,
    kpis: kpis.map((k) => ({
      ...k,
      value: cov.current ? k.value : null,
      previous: cov.previous ? k.previous : null,
      unavailable: cov.current ? k.unavailable : `${source} data starts on ${longDay(earliest)}.`,
    })),
  };
}

/** Builds a daily series where index i of the period lines up with day i of the comparison period. */
export function alignedSeries(w: Window, valueOn: (date: string) => number | null): SeriesPoint[] {
  return Array.from({ length: w.days }, (_, i) => {
    const date = shiftDay(w.start, i);
    const prevDate = shiftDay(w.prevStart, i);
    return { date, current: valueOn(date) ?? 0, previous: prevDate <= w.prevEnd ? (valueOn(prevDate) ?? 0) : null };
  });
}

/** Yesterday in Pacific time, the business's timezone, as YYYY-MM-DD. */
export function yesterdayPacific() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
  return shiftDay(today, -1);
}
