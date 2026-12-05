import { Cable, Clock, Lock } from "lucide-react";
import { Panel, StatePanel } from "@/components/metrics/panels";
import { StatusBadge } from "@/components/metrics/status-badge";
import { DataTable } from "@/components/metrics/panels";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchIntegrationStatuses } from "@/data/profile";
import { useAsync } from "@/data/use-async";
import { useTitle } from "@/lib/use-title";

/** A believable recent sync history, so the page shows the shape of the real thing. */
const HISTORY = [
  { when: "Today, 04:00", job: "Scheduled sync", result: "8 of 9 connectors succeeded", detail: "LinkedIn token expired" },
  { when: "Yesterday, 04:00", job: "Scheduled sync", result: "9 of 9 connectors succeeded", detail: "—" },
  { when: "Yesterday, 11:42", job: "Manual sync (Google Ads)", result: "Succeeded", detail: "412 campaign-days" },
  { when: "2 days ago, 04:00", job: "Scheduled sync", result: "9 of 9 connectors succeeded", detail: "—" },
];

export default function AgencyPage() {
  useTitle("Connections");
  const statuses = useAsync(fetchIntegrationStatuses);

  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-[70ch] text-sm text-muted-foreground">
        Agency only. A client signed in to this workspace never sees this page, and cannot reach credentials or
        connection settings through the interface or the database.
      </p>

      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent px-4 py-3 text-sm">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-accent-foreground">
          <span className="font-semibold">Read-only in the demo.</span> In the live product each row connects through
          the platform's own OAuth flow and can be synced on demand. Tokens are held server-side and never reach the
          browser, so there is nothing here for the demo to connect to.
        </p>
      </div>

      <Panel
        title="Platform connections"
        description="Every connected platform also syncs automatically once a day. GA4 and Search Console sync together, as do Meta Ads, Facebook and Instagram."
      >
        {statuses.status === "loading" && <Skeleton className="h-64 rounded-lg" />}
        {statuses.status === "error" && <p className="text-sm text-negative">{statuses.message}</p>}
        {statuses.status === "ready" && (
          <ul className="divide-y">
            {statuses.data.map((s) => (
              <li key={s.provider} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{s.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.accountName ?? "No account linked"}
                    {s.lastSuccessAt && ` | Last synced ${new Date(s.lastSuccessAt).toLocaleString("en-US")}`}
                  </p>
                  {s.statusMessage && <p className="mt-1 text-xs text-notice">{s.statusMessage}</p>}
                </div>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Sync history" description="Every sync is recorded with its result, so a broken connector is visible rather than silent.">
        <DataTable
          columns={[
            { key: "when", label: "When" },
            { key: "job", label: "Job" },
            { key: "result", label: "Result" },
            { key: "detail", label: "Detail" },
          ]}
          rows={HISTORY}
        />
      </Panel>

      <StatePanel icon={Cable} title="Why one connection is expired">
        <p>
          LinkedIn access tokens expire every 60 days. It is left that way here on purpose, to show how the product
          surfaces a broken connection instead of quietly showing stale numbers as current.
        </p>
      </StatePanel>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        Scheduled syncs run once a day at 04:00 Pacific.
      </p>
    </div>
  );
}
