import { describeChange, formatValue, type Change } from "./format";
import type { Kpi } from "./metrics";

// Plain, rule-based judgement of a period. Every statement is computed from the figures shown;
// nothing here is estimated or written by AI.

export type Signal = { channel: string; kpi: Kpi; change: Change; magnitude: number; text: string };

export type Verdict = {
  tone: "positive" | "mixed" | "negative" | "none";
  improved: Signal[];
  declined: Signal[];
  tooSmall: string[];
  judged: number;
};

/** Counts below this, in both periods, are too small to call a trend. */
const MIN_COUNT = 20;
/** Activity volumes, not outcomes: more is not better or worse by itself. */
const NOT_JUDGED = new Set(["sent", "spend"]);

function judge(channel: string, kpi: Kpi): Signal | "too-small" | null {
  if (NOT_JUDGED.has(kpi.key) || kpi.value === null || kpi.previous === null) return null;
  const change = describeChange(kpi.value, kpi.previous, kpi.format, kpi.better);
  if (!change || change.good === null) return null;

  const diff = kpi.value - kpi.previous;
  let significant: boolean;
  if (kpi.format === "percent") significant = Math.abs(diff) >= 0.005; // half a percentage point
  else if (kpi.format === "decimal") significant = Math.abs(diff) >= 0.3; // e.g. search position
  else {
    if (Math.max(kpi.value, kpi.previous) < MIN_COUNT) return "too-small";
    significant = kpi.previous === 0 ? true : Math.abs(diff / kpi.previous) >= 0.05;
  }
  if (!significant) return null;

  const magnitude = kpi.previous === 0 ? Infinity : Math.abs(diff / kpi.previous);
  const text = `${formatValue(kpi.value, kpi.format)} vs ${formatValue(kpi.previous, kpi.format)}`;
  return { channel, kpi, change, magnitude, text };
}

export function buildVerdict(inputs: { channel: string; kpis: Kpi[] }[]): Verdict {
  const improved: Signal[] = [];
  const declined: Signal[] = [];
  const tooSmall: string[] = [];

  for (const { channel, kpis } of inputs) {
    for (const kpi of kpis) {
      const s = judge(channel, kpi);
      if (s === "too-small") tooSmall.push(`${channel} ${kpi.label.toLowerCase()} (${formatValue(kpi.value, kpi.format)})`);
      else if (s && s.change.good) improved.push(s);
      else if (s) declined.push(s);
    }
  }
  improved.sort((a, b) => b.magnitude - a.magnitude);
  declined.sort((a, b) => b.magnitude - a.magnitude);

  const up = improved.length;
  const down = declined.length;
  const judged = up + down;
  const tone: Verdict["tone"] =
    judged === 0 ? "none" : up >= 2 * down && up >= 2 ? "positive" : down >= 2 * up && down >= 2 ? "negative" : "mixed";

  return { tone, improved, declined, tooSmall, judged };
}
