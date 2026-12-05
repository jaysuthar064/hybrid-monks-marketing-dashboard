import { CircleAlert, CircleCheck, ListChecks, Sparkles } from "lucide-react";
import type { Insight } from "@/data/insights";

function Section({ title, icon: Icon, items, tone }: { title: string; icon: typeof Sparkles; items: string[]; tone?: "positive" | "negative" }) {
  if (!items.length) return null;
  return (
    <div className="print:break-inside-avoid">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className={`size-4 ${tone === "positive" ? "text-positive" : tone === "negative" ? "text-negative" : "text-primary"}`} aria-hidden="true" />
        {title}
      </h3>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}

/** A saved period summary. Every figure in it was checked against the data before saving. */
export function InsightView({ insight }: { insight: Insight }) {
  const s = insight.summary;
  return (
    <article className="rounded-xl border bg-card p-5 md:p-6 print:break-inside-avoid">
      <p className="text-sm text-muted-foreground">
        {insight.period_label} compared with {insight.compare_label}
      </p>
      <h2 className="mt-1 text-xl font-semibold">{s.headline}</h2>
      <p className="mt-3 max-w-[70ch] text-sm leading-relaxed">{s.summary}</p>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Section title="What's working" icon={CircleCheck} items={s.working} tone="positive" />
        <Section title="Needs attention" icon={CircleAlert} items={s.attention} tone="negative" />
      </div>

      {s.recommendations.length > 0 && (
        <div className="mt-6 print:break-inside-avoid">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            Recommendations
          </h3>
          <dl className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {s.recommendations.map((r) => (
              <div key={r.channel + r.text} className="rounded-lg bg-background px-3 py-2 text-sm">
                <dt className="font-medium">{r.channel}</dt>
                <dd className="mt-0.5 leading-relaxed text-muted-foreground">{r.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-6">
        <Section title="Suggested next steps" icon={ListChecks} items={s.next_actions} />
      </div>

      <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">
        {insight.source === "ai"
          ? `Written by AI (${insight.model}) from the figures on the dashboard, and checked so that every number matches the data.`
          : "Written from the dashboard's own figures using fixed rules."}{" "}
        Created {new Date(insight.created_at).toLocaleString("en-US")}.
      </p>
    </article>
  );
}
