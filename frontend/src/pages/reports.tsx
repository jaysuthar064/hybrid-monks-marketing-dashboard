import { FileDown, Printer, TriangleAlert } from "lucide-react";
import { useSearchParams } from "react-router";
import { InsightView } from "@/components/metrics/insight-view";
import { DataTable, PageSkeleton, Panel, StatePanel } from "@/components/metrics/panels";
import { PeriodSummary } from "@/components/metrics/period-summary";
import { Button } from "@/components/ui/button";
import { loadPeriod, type PeriodData } from "@/data/period";
import { useAsync } from "@/data/use-async";
import { composeDemoInsight } from "@/demo/insights";
import { BRAND } from "@/demo/brand";
import { DemoLine } from "@/components/shell/demo-badge";
import { describeChange, formatValue } from "@/lib/format";
import { parseRange } from "@/lib/metrics";
import { useTitle } from "@/lib/use-title";

function rowsFor(p: PeriodData) {
  return p.live.flatMap((c) =>
    c.data.kpis.map((k) => ({
      channel: c.name,
      metric: k.label,
      value: formatValue(k.value, k.format),
      previous: formatValue(k.previous, k.format),
      change: describeChange(k.value, k.previous, k.format, k.better)?.text ?? "Not available",
    })),
  );
}

function downloadCsv(p: PeriodData) {
  const quote = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ["Channel", "Metric", p.label, p.compareLabel, "Change"];
  const notice = [`DEMO DATA - sample figures generated for the ${BRAND.product} demo, not real performance.`, "", "", "", ""];
  const lines = [notice, header, ...rowsFor(p).map((r) => [r.channel, r.metric, r.value, r.previous, r.change])].map((row) => row.map(quote).join(","));
  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${BRAND.fileSlug}-${p.start}-to-${p.end}-DEMO.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  useTitle("Reports");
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
      <StatePanel icon={TriangleAlert} title="The report could not be loaded" action={<Button variant="outline" onClick={loaded.reload}>Try again</Button>}>
        <p>{loaded.message}</p>
      </StatePanel>
    );
  }

  const { period, insight } = loaded.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" /> Download PDF
        </Button>
        <Button variant="outline" onClick={() => downloadCsv(period)} disabled={!period.live.length}>
          <FileDown aria-hidden="true" /> Download CSV
        </Button>
        <p className="text-xs text-muted-foreground">For PDF, choose "Save as PDF" as the printer.</p>
      </div>

      <header className="flex items-center gap-4 border-b pb-5">
        <img src="/brand/mark.png" alt="" width={590} height={590} className="size-14" />
        <div>
          <h2 className="text-2xl font-semibold">Marketing report: {period.label}</h2>
          <p className="text-sm text-muted-foreground">
            {BRAND.name}, compared with {period.compareLabel}. Prepared {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}.
          </p>
        </div>
      </header>

      {/* The report is the one thing here that leaves the screen, so the disclosure prints with it. */}
      <DemoLine />

      <PeriodSummary verdict={period.verdict} label={period.label} compareLabel={period.compareLabel} notConnected={period.demo.map((c) => c.name)} />

      {insight && <InsightView insight={insight} />}

      {period.live.map((c) => (
        <Panel key={c.module} title={`${c.name}: ${c.data.platform}`} className="print:break-inside-avoid">
          <DataTable
            columns={[
              { key: "metric", label: "Metric" },
              { key: "value", label: period.label, align: "right" },
              { key: "previous", label: period.compareLabel, align: "right" },
              { key: "change", label: "Change", align: "right" },
            ]}
            rows={rowsFor({ ...period, live: [c] })}
          />
          {c.data.notes?.map((n) => (
            <p key={n} className="mt-3 text-xs text-muted-foreground">
              {n}
            </p>
          ))}
        </Panel>
      ))}

      {!period.live.length && (
        <StatePanel icon={TriangleAlert} title="No data for this period">
          <p>In the live product a report only ever includes connected platforms.</p>
        </StatePanel>
      )}

      <p className="text-xs text-muted-foreground">
        Figures come straight from each platform. Each platform counts results its own way, so they are never added together.
        {period.demo.length > 0 && ` Not included until connected: ${period.demo.map((c) => c.name).join(", ")}.`}
      </p>
    </div>
  );
}
