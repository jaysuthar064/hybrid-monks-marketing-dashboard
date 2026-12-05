import { CircleAlert, CircleCheck, Scale, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import type { Signal, Verdict } from "@/lib/verdict";
import { cn } from "@/lib/utils";

const TONES: Record<Verdict["tone"], { label: string; icon: LucideIcon; className: string }> = {
  positive: { label: "Mostly positive", icon: TrendingUp, className: "bg-positive-soft text-positive" },
  mixed: { label: "Mixed", icon: Scale, className: "bg-notice-soft text-notice" },
  negative: { label: "Needs work", icon: TrendingDown, className: "bg-negative-soft text-negative" },
  none: { label: "Not enough data yet", icon: Scale, className: "bg-muted text-muted-foreground" },
};

function SignalList({ title, icon: Icon, tone, items, empty }: { title: string; icon: LucideIcon; tone: "positive" | "negative"; items: Signal[]; empty: string }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className={cn("size-4", tone === "positive" ? "text-positive" : "text-negative")} aria-hidden="true" />
        {title}
      </h3>
      {items.length ? (
        <ul className="mt-3 flex flex-col gap-2">
          {items.slice(0, 4).map((s) => (
            <li key={`${s.channel}-${s.kpi.key}`} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-lg bg-background px-3 py-2 text-sm">
              <span>
                <span className="font-medium">{s.channel}</span> <span className="text-muted-foreground">{s.kpi.label.toLowerCase()}</span>
              </span>
              <span className="tabular-nums">
                <span className={cn("font-semibold", tone === "positive" ? "text-positive" : "text-negative")}>{s.change.text}</span>
                <span className="text-muted-foreground"> ({s.text})</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      )}
    </div>
  );
}

/** The client-facing answer to "how did this period go?", computed only from live data. */
export function PeriodSummary({
  verdict,
  label,
  compareLabel,
  notConnected,
}: {
  verdict: Verdict;
  label: string;
  compareLabel: string;
  notConnected: string[];
}) {
  const tone = TONES[verdict.tone];
  const ToneIcon = tone.icon;
  const up = verdict.improved.length;

  return (
    <section aria-labelledby="period-summary-title" className="rounded-xl border bg-card p-5 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm text-muted-foreground">
            {label} compared with {compareLabel}
          </p>
          <h2 id="period-summary-title" className="mt-1 text-xl font-semibold">
            {verdict.tone === "none"
              ? "Not enough live data to judge this period yet."
              : `${up} of ${verdict.judged} key ${verdict.judged === 1 ? "number" : "numbers"} improved.`}
          </h2>
        </div>
        <span className={cn("inline-flex w-fit shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold", tone.className)}>
          <ToneIcon className="size-4" aria-hidden="true" />
          {tone.label}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
        <SignalList title="What's working" icon={CircleCheck} tone="positive" items={verdict.improved} empty="Nothing clearly improved in this period." />
        <SignalList title="Needs attention" icon={CircleAlert} tone="negative" items={verdict.declined} empty="Nothing clearly declined in this period." />
      </div>

      {(verdict.tooSmall.length > 0 || notConnected.length > 0) && (
        <div className="mt-5 flex flex-col gap-1 border-t pt-4 text-xs text-muted-foreground">
          {verdict.tooSmall.length > 0 && <p>Too little data to call a trend: {verdict.tooSmall.join(", ")}.</p>}
          {notConnected.length > 0 && <p>Not included until connected: {notConnected.join(", ")}.</p>}
          <p>Only changes of at least 5% (or half a percentage point for rates) count. Ad spend and emails sent are not judged.</p>
        </div>
      )}
    </section>
  );
}
