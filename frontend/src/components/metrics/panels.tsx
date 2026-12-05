import { FlaskConical, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatValue } from "@/lib/format";
import type { TableColumn, TableRow as Row } from "@/lib/metrics";
import { cn } from "@/lib/utils";

/**
 * Shown on a page whose channel has no connector yet, so example figures are never mistaken
 * for real ones. The demo build treats every channel as connected, so this does not currently
 * render; it is kept because it is still the correct component for that state.
 */
export function DemoNotice({ platform }: { platform: string }) {
  return (
    <div role="note" className="flex items-start gap-3 rounded-xl border border-notice/20 bg-notice-soft px-4 py-3 text-sm text-notice">
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">Not connected.</span> These are example figures. Live figures replace them
        once the connection to {platform} is set up.
      </p>
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card p-5", className)}>
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function DataTable({ columns, rows }: { columns: TableColumn[]; rows: Row[] }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c.key} className={cn("text-muted-foreground", c.align === "right" && "text-right")}>
                {c.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={i}>
              {columns.map((c) => {
                const v = row[c.key];
                return (
                  <TableCell key={c.key} className={cn(c.align === "right" && "text-right tabular-nums")}>
                    {c.format && typeof v !== "string" ? formatValue(v ?? null, c.format) : (v ?? "Not available")}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/** Empty, disconnected and not-yet-built states share one calm layout with a clear next step. */
export function StatePanel({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed bg-card px-6 py-10 sm:items-center sm:text-center">
      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="max-w-md text-sm text-muted-foreground">{children}</div>
      {action}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-5 w-72" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
