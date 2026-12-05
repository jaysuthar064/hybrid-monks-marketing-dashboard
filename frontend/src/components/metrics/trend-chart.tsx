import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompact, formatDay, formatValue } from "@/lib/format";
import type { Format, SeriesPoint } from "@/lib/metrics";

type Entry = { dataKey?: unknown; value?: unknown };

export function TrendChart({ points, label, format }: { points: SeriesPoint[]; label: string; format: Format }) {
  const renderTooltip = (active: boolean | undefined, payload: readonly Entry[] | undefined, day: unknown) => {
    if (!active || !payload?.length) return null;
    const value = (key: string) => {
      const v = payload.find((p) => p.dataKey === key)?.value;
      return typeof v === "number" ? v : null;
    };
    return (
      <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-sm">
        <p className="font-medium">{formatDay(String(day))}</p>
        <p className="mt-1 tabular-nums">
          {label}: {formatValue(value("current"), format)}
        </p>
        <p className="tabular-nums text-muted-foreground">Previous period: {formatValue(value("previous"), format)}</p>
      </div>
    );
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.18} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            tickFormatter={(v: number) => formatCompact(v, format)}
            tickLine={false}
            axisLine={false}
            width={52}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            content={(props) => renderTooltip(props.active, props.payload, props.label)}
            cursor={{ stroke: "var(--border)" }}
          />
          <Line
            type="monotone"
            dataKey="previous"
            stroke="var(--chart-2)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="current"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#trend-fill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
