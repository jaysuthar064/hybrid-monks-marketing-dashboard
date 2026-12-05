import type { Insight, InsightSummary } from "@/data/insights";
import { formatValue } from "@/lib/format";
import type { Verdict } from "@/lib/verdict";
import { BRAND } from "./brand";

/*
  The demo has no backend, so nothing here calls an AI model.

  Instead this composes the summary from the SAME rule-based verdict the real product falls
  back to when the AI is unavailable. That means the words can never contradict the figures
  on screen, and the summary re-composes itself whenever the date range changes.

  In the live product this page is written by an AI model from the same verified figures, and
  any summary quoting a number that is not in those figures is rejected and replaced by exactly
  this rule-based text.
*/

/** Advice per channel, picked by whether the channel is doing well or badly. */
const ADVICE: Record<string, { up: string; down: string }> = {
  Website: {
    up: "Engagement is holding as traffic grows, which usually means the new visitors are the right ones. Worth putting more behind whichever channel is sending them.",
    down: "Traffic softened this period. Check whether a landing page changed or a campaign ended before reading anything into it.",
  },
  Search: {
    up: "Average position improved, so the pages gaining ground are worth expanding rather than leaving as they are.",
    down: "Positions slipped. Look at which queries lost ground before refreshing content broadly.",
  },
  "Google Ads": {
    up: "Cost per conversion is moving the right way. Shifting budget toward the campaigns driving that would compound it.",
    down: "Cost per conversion rose. Check search terms for waste before increasing the budget.",
  },
  "Meta Ads": {
    up: "Lead volume is up without a matching rise in spend, which points to creative that is still fresh.",
    down: "Lead volume fell while spend held. That is usually creative fatigue; rotate the top ad set first.",
  },
  Social: {
    up: "The posts earning the most interactions are the teardown-style ones. More of that format is the cheapest win here.",
    down: "Reach dropped. Posting cadence is the first thing to check, before the content itself.",
  },
  Email: {
    up: "Open rate improved against a growing list, which is the harder version of that win.",
    down: "Click rate slipped even though opens held. That points at the offer in the email, not the subject line.",
  },
};

const NEXT_ACTIONS: Record<Verdict["tone"], string[]> = {
  positive: [
    "Hold the current budget split for another period and confirm the gains repeat.",
    "Write up the two best-performing campaigns so the approach can be reused.",
    "Review the channels that were too small to judge and decide whether to invest or drop them.",
  ],
  mixed: [
    "Move a share of budget from the weakest paid campaign to the strongest.",
    "Pick one declining metric and agree a target for next period, rather than chasing all of them.",
    "Check the tracking on any channel that moved unexpectedly before acting on it.",
  ],
  negative: [
    "Pause the worst-performing campaign rather than reducing every budget evenly.",
    "Confirm tracking is intact before concluding performance actually fell.",
    "Agree one metric to recover next period and leave the rest alone.",
  ],
  none: [
    "Connect the remaining platforms so the next period has something to compare against.",
    "Agree which metrics matter most, so the summary can focus on them.",
  ],
};

function sentence(items: string[]) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function composeDemoInsight(
  verdict: Verdict,
  periodLabel: string,
  compareLabel: string,
  notConnected: string[],
): Insight {
  const up = verdict.improved.length;
  const down = verdict.declined.length;

  // The period label is used verbatim: it may be a month ("November 2026") or a phrase
  // ("Last 7 days"), and re-casing it breaks one or the other.
  const headline =
    verdict.tone === "positive"
      ? `${periodLabel}: ${up} of ${verdict.judged} tracked numbers improved`
      : verdict.tone === "negative"
        ? `${periodLabel}: ${down} of ${verdict.judged} tracked numbers went backwards`
        : verdict.tone === "mixed"
          ? `${periodLabel}: ${up} up, ${down} down`
          : `${periodLabel}: not enough data to judge yet`;

  const lead =
    verdict.tone === "none"
      ? `There is not yet enough connected data to compare ${periodLabel} with ${compareLabel}.`
      : `Across ${BRAND.name}' own marketing, ${up} of ${verdict.judged} tracked numbers improved against ${compareLabel}` +
        (down ? `, while ${down} moved the wrong way.` : ".");

  const biggest = verdict.improved[0] ?? verdict.declined[0];
  const detail = biggest
    ? ` The largest single move was ${biggest.channel.toLowerCase()} ${biggest.kpi.label.toLowerCase()}, now ${formatValue(biggest.kpi.value, biggest.kpi.format)} against ${formatValue(biggest.kpi.previous, biggest.kpi.format)}.`
    : "";

  const caveat = notConnected.length
    ? ` ${sentence(notConnected)} ${notConnected.length === 1 ? "is" : "are"} not included, because ${notConnected.length === 1 ? "it is" : "they are"} not connected.`
    : "";

  const tooSmall = verdict.tooSmall.length
    ? ` Some figures moved but were too small to call a trend: ${sentence(verdict.tooSmall)}.`
    : "";

  // One recommendation per channel that produced a signal, strongest first. A channel with any
  // declining metric gets the "down" advice even if something else about it improved: a channel
  // listed under "Needs attention" must not also be congratulated.
  const declining = new Set(verdict.declined.map((s) => s.channel));
  const seen = new Set<string>();
  const recommendations: InsightSummary["recommendations"] = [];
  for (const s of [...verdict.declined, ...verdict.improved]) {
    if (seen.has(s.channel) || !ADVICE[s.channel]) continue;
    seen.add(s.channel);
    recommendations.push({
      channel: s.channel,
      text: declining.has(s.channel) ? ADVICE[s.channel].down : ADVICE[s.channel].up,
    });
    if (recommendations.length === 4) break;
  }

  const summary: InsightSummary = {
    headline,
    summary: lead + detail + tooSmall + caveat,
    working: verdict.improved
      .slice(0, 4)
      .map((s) => `${s.channel} ${s.kpi.label.toLowerCase()} ${s.change.text} (${s.text}).`),
    attention: verdict.declined
      .slice(0, 4)
      .map((s) => `${s.channel} ${s.kpi.label.toLowerCase()} ${s.change.text} (${s.text}).`),
    recommendations,
    next_actions: NEXT_ACTIONS[verdict.tone],
  };

  return {
    id: `demo-${periodLabel}`,
    summary,
    source: "rules",
    model: null,
    // Stable within a period so the demo does not look like it regenerates on every click.
    created_at: new Date().toISOString(),
    period_label: periodLabel,
    compare_label: compareLabel,
  };
}
