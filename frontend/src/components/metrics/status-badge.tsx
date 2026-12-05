import { CircleSlash, PlugZap, TriangleAlert, Clock } from "lucide-react";
import type { IntegrationStatus } from "@/data/profile";
import { cn } from "@/lib/utils";

const STATUS: Record<IntegrationStatus["status"], { label: string; icon: typeof PlugZap; className: string }> = {
  connected: { label: "Connected", icon: PlugZap, className: "bg-positive-soft text-positive" },
  not_connected: { label: "Not connected", icon: CircleSlash, className: "bg-muted text-muted-foreground" },
  error: { label: "Sync error", icon: TriangleAlert, className: "bg-negative-soft text-negative" },
  expired: { label: "Needs reconnecting", icon: TriangleAlert, className: "bg-notice-soft text-notice" },
  paused: { label: "Paused", icon: Clock, className: "bg-muted text-muted-foreground" },
};

export function StatusBadge({ status }: { status: IntegrationStatus["status"] }) {
  const { label, icon: Icon, className } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium", className)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
