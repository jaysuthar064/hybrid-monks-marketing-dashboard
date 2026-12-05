import { ArrowDownRight, ArrowUpRight, CircleSlash, Minus } from "lucide-react";
import { describeChange, formatValue } from "@/lib/format";
import type { Kpi } from "@/lib/metrics";
import { cn } from "@/lib/utils";

export function KpiCard({ kpi, compareLabel }: { kpi: Kpi; compareLabel: string }) {
  const change = describeChange(kpi.value, kpi.previous, kpi.format, kpi.better);

  return (
    <div className="flex min-h-36 flex-col rounded-xl border bg-card p-5">
      <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>

      {kpi.value === null ? (
        <div className="mt-3 flex flex-1 flex-col">
          <p className="flex items-center gap-2 text-base font-medium">
            <CircleSlash className="size-4 text-muted-foreground" aria-hidden="true" />
            Not available
          </p>
          {kpi.unavailable && <p className="mt-1 text-sm text-muted-foreground">{kpi.unavailable}</p>}
        </div>
      ) : (
        <>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{formatValue(kpi.value, kpi.format)}</p>
          <div className="mt-auto pt-3">
            {change ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium tabular-nums",
                    change.good === true && "bg-positive-soft text-positive",
                    change.good === false && "bg-negative-soft text-negative",
                    change.good === null && "bg-muted text-muted-foreground",
                  )}
                >
                  {change.direction === "up" && <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                  {change.direction === "down" && <ArrowDownRight className="size-3.5" aria-hidden="true" />}
                  {change.direction === "flat" && <Minus className="size-3.5" aria-hidden="true" />}
                  {change.text}
                  <span className="sr-only">
                    {change.good === true ? "(improvement)" : change.good === false ? "(decline)" : ""}
                  </span>
                </span>
                <span className="text-muted-foreground">vs {compareLabel}</span>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">No earlier period to compare</p>
            )}
          </div>
        </>
      )}

      {kpi.note && <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">{kpi.note}</p>}
    </div>
  );
}
