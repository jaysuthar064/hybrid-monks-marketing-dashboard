import type { Format } from "@/lib/metrics";

const LOCALE = "en-US";

export function formatValue(value: number | null, format: Format, currency = "USD"): string {
  if (value === null || Number.isNaN(value)) return "Not available";
  switch (format) {
    case "currency":
      return new Intl.NumberFormat(LOCALE, {
        style: "currency",
        currency,
        maximumFractionDigits: Math.abs(value) < 100 ? 2 : 0,
      }).format(value);
    case "percent":
      return new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 1 }).format(value);
    case "decimal":
      return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(value);
    default:
      return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }).format(value);
  }
}

export function formatCompact(value: number, format: Format, currency = "USD"): string {
  if (format === "percent") return formatValue(value, format);
  return new Intl.NumberFormat(LOCALE, {
    notation: "compact",
    maximumFractionDigits: 1,
    ...(format === "currency" ? { style: "currency", currency } : {}),
  }).format(value);
}

export type Change = { text: string; direction: "up" | "down" | "flat"; good: boolean | null };

/**
 * Change against the previous period. Rates are compared in percentage points,
 * because "+0.4 pts" is clearer than "+9.8%" of a 4% rate.
 */
export function describeChange(
  value: number | null,
  previous: number | null,
  format: Format,
  better: "up" | "down" | "neutral",
): Change | null {
  if (value === null || previous === null) return null;
  const diff = value - previous;
  const direction = Math.abs(diff) < 1e-9 ? "flat" : diff > 0 ? "up" : "down";
  const good = direction === "flat" || better === "neutral" ? null : (direction === "up") === (better === "up");
  const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";

  if (format === "percent") {
    return { text: `${sign}${Math.abs(diff * 100).toFixed(1)} pts`, direction, good };
  }
  if (format === "decimal") {
    return { text: `${sign}${Math.abs(diff).toFixed(1)}`, direction, good };
  }
  if (previous === 0) return null;
  const pct = (diff / Math.abs(previous)) * 100;
  return { text: `${sign}${Math.abs(pct).toFixed(1)}%`, direction, good };
}

export function formatDay(iso: string) {
  return new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
