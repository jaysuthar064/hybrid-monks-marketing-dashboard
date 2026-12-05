import { formatDay, formatValue } from "@/lib/format";
import type { ModuleData } from "@/lib/metrics";
import { cn } from "@/lib/utils";
import { KpiCard } from "./kpi-card";
import { DataTable, DemoNotice, Panel } from "./panels";
import { TrendChart } from "./trend-chart";

/** One layout for every channel page: period, KPIs, trend, breakdown table. */
export function ModuleView({ data, demo }: { data: ModuleData; demo: boolean }) {
  const kpiCols = data.kpis.length === 5 ? "xl:grid-cols-5" : data.kpis.length === 6 ? "xl:grid-cols-3" : "xl:grid-cols-4";
  const { label, compareLabel } = data.period;

  return (
    <div className="flex flex-col gap-6">
      <div className="max-w-[70ch] text-sm text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">{label}</span>, compared with {compareLabel}. {data.description} Source:{" "}
          {data.platform}.
        </p>
        {!demo && (
          <p className="pt-1">{data.syncedAt ? `Last synced ${new Date(data.syncedAt).toLocaleString("en-US")}.` : "Not synced yet."}</p>
        )}
      </div>
      {demo && <DemoNotice platform={data.platform} />}

      <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", kpiCols)}>
        {data.kpis.map((kpi) => (
          <KpiCard key={kpi.key} kpi={kpi} compareLabel={compareLabel} />
        ))}
      </div>

      {data.chart && (
        <Panel title={data.chart.title} description={`${label} (solid) compared with ${compareLabel} (dashed), day by day.`}>
          <figure>
            <TrendChart points={data.chart.points} label={data.chart.label} format={data.chart.format} />
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-hidden="true">
              <span className="flex items-center gap-2">
                <span className="h-0.5 w-5 bg-chart-1" /> {label}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-5 border-t-2 border-dashed border-chart-2" /> {compareLabel}
              </span>
            </div>
            {/* Table twin of the chart for screen readers (the dashed comparison line is low-contrast). */}
            <table className="sr-only">
              <caption>
                {data.chart.title}: {label} compared with {compareLabel}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">{label}</th>
                  <th scope="col">{compareLabel}</th>
                </tr>
              </thead>
              <tbody>
                {data.chart.points.map((p) => (
                  <tr key={p.date}>
                    <th scope="row">{formatDay(p.date)}</th>
                    <td>{formatValue(p.current, data.chart!.format)}</td>
                    <td>{formatValue(p.previous, data.chart!.format)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </Panel>
      )}

      <Panel title={data.table.title}>
        {data.table.rows.length ? (
          <DataTable columns={data.table.columns} rows={data.table.rows} />
        ) : (
          <p className="text-sm text-muted-foreground">Nothing in this period.</p>
        )}
      </Panel>

      {data.notes?.map((note) => (
        <p key={note} className="text-xs text-muted-foreground">
          {note}
        </p>
      ))}
    </div>
  );
}
