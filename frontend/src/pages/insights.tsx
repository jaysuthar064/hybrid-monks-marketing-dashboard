import { Sparkles, TriangleAlert } from "lucide-react";
import { useSearchParams } from "react-router";
import { InsightView } from "@/components/metrics/insight-view";
import { PageSkeleton, StatePanel } from "@/components/metrics/panels";
import { Button } from "@/components/ui/button";
import { loadPeriod } from "@/data/period";
import { useAsync } from "@/data/use-async";
import { composeDemoInsight } from "@/demo/insights";
import { parseRange } from "@/lib/metrics";
import { useTitle } from "@/lib/use-title";

export default function InsightsPage() {
  useTitle("AI Insights");
  const [params] = useSearchParams();
  const range = parseRange(params.get("range") ?? undefined);
  const loaded = useAsync(async () => {
    const period = await loadPeriod(range);
    return {
      period,
      insight: composeDemoInsight(period.verdict, period.label, period.compareLabel, period.demo.map((c) => c.name)),
    };
  }, [range.key]);

  if (loaded.status === "loading") return <PageSkeleton />;
  if (loaded.status === "error") {
    return (
      <StatePanel icon={TriangleAlert} title="Insights could not be loaded" action={<Button variant="outline" onClick={loaded.reload}>Try again</Button>}>
        <p>{loaded.message}</p>
      </StatePanel>
    );
  }

  const { period, insight } = loaded.data;

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-[70ch] text-sm text-muted-foreground">
        A plain-language summary of <span className="font-medium text-foreground">{period.label}</span> compared with{" "}
        {period.compareLabel}, written only from figures shown on this dashboard.
      </p>

      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-3 text-sm">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-accent-foreground">
          <span className="font-semibold">How this works in the live product.</span> The dashboard calculates every
          figure and change itself, then sends only those verified totals to an AI model, which writes the sentences
          around them. Any summary quoting a number that is not in the data is rejected and replaced by the rule-based
          text below &mdash; so an invented statistic cannot reach a client. This demo shows that fallback text, composed
          from the same figures.
        </p>
      </div>

      <InsightView insight={insight} />
    </div>
  );
}
