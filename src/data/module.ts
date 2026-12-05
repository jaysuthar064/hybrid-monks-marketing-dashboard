import { getDemoModule } from "@/demo/modules";
import { resolveWindow, shiftDay, yesterdayPacific, type ModuleData, type ModuleKey, type Range } from "@/lib/metrics";

export type ModuleResult = {
  data: ModuleData;
  /**
   * In the live product this means "this channel has no connector yet, so these are example
   * figures" — it drives a per-page amber notice and excludes the channel from reports.
   *
   * In the demo build every channel is "connected" to the demo source, so this is always false
   * and the whole dashboard behaves as it does with real data: verdicts are computed, reports
   * are populated, nothing is excluded. Honesty is carried by the persistent demo badge in the
   * header and on the report, not by blanking the interface.
   */
  demo: boolean;
};

export async function getModule(key: ModuleKey, range: Range): Promise<ModuleResult> {
  const w = resolveWindow(range, yesterdayPacific());
  const demo = getDemoModule(key, w.days);
  // Demo series are re-dated onto the selected period so the chart matches its label.
  const chart = demo.chart && { ...demo.chart, points: demo.chart.points.map((p, i) => ({ ...p, date: shiftDay(w.start, i) })) };
  return {
    data: {
      ...demo,
      chart,
      // A plausible sync moment, so the freshness line has something to show.
      syncedAt: `${w.end}T11:20:00.000Z`,
      period: { label: w.label, compareLabel: w.compareLabel, start: w.start, end: w.end },
    },
    demo: false,
  };
}
