import type { ModuleKey, Range } from "@/lib/metrics";
import { buildVerdict, type Verdict } from "@/lib/verdict";
import { getModule, type ModuleResult } from "./module";

export const CHANNELS: { module: ModuleKey; name: string; href: string }[] = [
  { module: "website", name: "Website", href: "/website" },
  { module: "seo", name: "Search", href: "/seo" },
  { module: "google-ads", name: "Google Ads", href: "/google-ads" },
  { module: "meta-ads", name: "Meta Ads", href: "/meta-ads" },
  { module: "social", name: "Social", href: "/social" },
  { module: "email", name: "Email", href: "/email" },
];

export type ChannelResult = (typeof CHANNELS)[number] & ModuleResult;

export type PeriodData = {
  start: string;
  end: string;
  channels: ChannelResult[];
  live: ChannelResult[];
  demo: ChannelResult[];
  verdict: Verdict;
  label: string;
  compareLabel: string;
};

/** Every channel for one period, with the verdict built from live data only. */
export async function loadPeriod(range: Range): Promise<PeriodData> {
  const results = await Promise.all(CHANNELS.map((c) => getModule(c.module, range)));
  const channels = CHANNELS.map((c, i) => ({ ...c, ...results[i] }));
  const live = channels.filter((c) => !c.demo);
  const anchor = channels[0].data.period;
  return {
    start: anchor.start,
    end: anchor.end,
    channels,
    live,
    demo: channels.filter((c) => c.demo),
    verdict: buildVerdict(live.map((c) => ({ channel: c.name, kpis: c.data.kpis }))),
    label: anchor.label,
    compareLabel: anchor.compareLabel,
  };
}
