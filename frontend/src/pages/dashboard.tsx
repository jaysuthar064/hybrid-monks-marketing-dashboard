import { TriangleAlert } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { KpiCard } from "@/components/metrics/kpi-card";
import { DataTable, DemoNotice, PageSkeleton, Panel, StatePanel } from "@/components/metrics/panels";
import { DemoLine } from "@/components/shell/demo-badge";
import { PeriodSummary } from "@/components/metrics/period-summary";
import { TrendChart } from "@/components/metrics/trend-chart";
import { Button } from "@/components/ui/button";
import { getModule } from "@/data/module";
import { useAsync } from "@/data/use-async";
import { describeChange, formatValue } from "@/lib/format";
import { parseRange, type Kpi, type ModuleKey } from "@/lib/metrics";
import { useTitle } from "@/lib/use-title";
import { buildVerdict } from "@/lib/verdict";

const CHANNELS: { module: ModuleKey; name: string; href: string }[] = [
  { module: "website", name: "Website", href: "/website" },
  { module: "seo", name: "Search", href: "/seo" },
  { module: "google-ads", name: "Google Ads", href: "/google-ads" },
  { module: "meta-ads", name: "Meta Ads", href: "/meta-ads" },
  { module: "social", name: "Social", href: "/social" },
  { module: "email", name: "Email", href: "/email" },
];

// The one headline figure per channel; the first match wins (live and demo data use different keys).
const HEADLINES: { module: ModuleKey; keys: string[] }[] = [
  { module: "website", keys: ["sessions"] },
  { module: "website", keys: ["signUps", "keyEvents"] },
  { module: "seo", keys: ["clicks"] },
  { module: "google-ads", keys: ["conversions"] },
  { module: "meta-ads", keys: ["leads"] },
  { module: "email", keys: ["openRate"] },
];

export default function DashboardPage() {
  useTitle("Dashboard");
  const [params] = useSearchParams();
  const range = parseRange(params.get("range") ?? undefined);
  const loaded = useAsync(() => Promise.all(CHANNELS.map((c) => getModule(c.module, range))), [range.key]);

  if (loaded.status === "loading") return <PageSkeleton />;
  if (loaded.status === "error") {
    return (
      <StatePanel icon={TriangleAlert} title="Figures could not be loaded" action={<Button variant="outline" onClick={loaded.reload}>Try again</Button>}>
        <p>{loaded.message}</p>
      </StatePanel>
    );
  }

  const byModule = new Map(CHANNELS.map((c, i) => [c.module, { ...c, ...loaded.data[i] }]));
  const live = [...byModule.values()].filter((m) => !m.demo);
  const demo = [...byModule.values()].filter((m) => m.demo);
  const anchor = byModule.get("website")!;

  // The verdict only ever uses live data. Demo channels are listed as not connected.
  const verdict = buildVerdict(live.map((m) => ({ channel: m.name, kpis: m.data.kpis })));

  const headline = HEADLINES.flatMap((h) => {
    const m = byModule.get(h.module)!;
    const kpi = h.keys.map((k) => m.data.kpis.find((x) => x.key === k)).find(Boolean) as Kpi | undefined;
    return kpi ? [{ m, kpi }] : [];
  });

  return (
    <div className="flex flex-col gap-6">
      <DemoLine />

      <PeriodSummary
        verdict={verdict}
        label={anchor.data.period.label}
        compareLabel={anchor.data.period.compareLabel}
        notConnected={demo.map((m) => m.name)}
      />

      {demo.length > 0 && <DemoNotice platform={demo.map((m) => m.name).join(", ")} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {headline.map(({ m, kpi }) => (
          <div key={`${m.module}-${kpi.key}`} className="relative">
            <KpiCard kpi={{ ...kpi, label: `${m.name}: ${kpi.label}`, note: m.demo ? "Demo data" : undefined }} compareLabel={m.data.period.compareLabel} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Website sessions" description={`${anchor.data.period.label} (solid) compared with ${anchor.data.period.compareLabel} (dashed).`}>
          {anchor.data.chart && <TrendChart points={anchor.data.chart.points} label="Sessions" format="number" />}
        </Panel>
        <Panel title="Channel summary">
          <DataTable
            columns={[
              { key: "channel", label: "Channel" },
              { key: "metric", label: "Metric" },
              { key: "value", label: "Value", align: "right" },
              { key: "change", label: "Change", align: "right" },
            ]}
            rows={headline.map(({ m, kpi }) => ({
              channel: m.demo ? `${m.name} (demo)` : m.name,
              metric: kpi.label,
              value: formatValue(kpi.value, kpi.format),
              change: describeChange(kpi.value, kpi.previous, kpi.format, kpi.better)?.text ?? "Not available",
            }))}
          />
          <p className="mt-4 text-xs text-muted-foreground">
            Each platform counts results its own way, so website sign-ups, Google Ads conversions and Meta leads are never added together.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {CHANNELS.map((c) => (
              <Link key={c.href} to={`${c.href}?range=${range.key}`} className="font-medium text-primary underline-offset-4 hover:underline">
                {c.name}
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
