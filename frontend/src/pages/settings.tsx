import { LoaderCircle, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Panel, StatePanel } from "@/components/metrics/panels";
import { StatusBadge } from "@/components/metrics/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchClientProfile, fetchIntegrationStatuses, savePreferences, type ClientProfile } from "@/data/profile";
import { useAsync } from "@/data/use-async";
import { CURRENCIES, DATE_FORMATS, TIMEZONES } from "@/lib/preferences";
import { useTitle } from "@/lib/use-title";

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{value ?? "Not set"}</dd>
    </div>
  );
}

function Choice({
  id,
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function PreferencesForm({ profile, disabled }: { profile: ClientProfile; disabled: boolean }) {
  const [prefs, setPrefs] = useState({
    timezone: profile.timezone,
    reportingCurrency: profile.reportingCurrency,
    dateFormat: profile.dateFormat,
  });
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ ok?: boolean; error?: string }>({});

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await savePreferences(prefs);
    setSaving(false);
    setResult(error ? { error } : { ok: true });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Choice id="timezone" label="Timezone" value={prefs.timezone} disabled={disabled}
          onChange={(timezone) => setPrefs((p) => ({ ...p, timezone }))} options={TIMEZONES} />
        <Choice id="currency" label="Reporting currency" value={prefs.reportingCurrency} disabled={disabled}
          onChange={(reportingCurrency) => setPrefs((p) => ({ ...p, reportingCurrency }))}
          options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
        <Choice id="dateFormat" label="Date format" value={prefs.dateFormat} disabled={disabled}
          onChange={(dateFormat) => setPrefs((p) => ({ ...p, dateFormat }))} options={DATE_FORMATS} />
      </div>
      <p className="text-xs text-muted-foreground">
        The timezone sets date-range boundaries and labels. Each platform&apos;s own daily figures stay in the
        timezone that platform reports in, so they match its screens.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={disabled || saving}>
          {saving && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          Save preferences
        </Button>
        <p aria-live="polite" className="text-sm">
          {result.ok && <span className="text-positive">Saved for this session.</span>}
          {result.error && <span className="text-negative">{result.error}</span>}
        </p>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  useTitle("Settings");
  const profile = useAsync(fetchClientProfile);
  const statuses = useAsync(fetchIntegrationStatuses);

  if (profile.status === "error" || statuses.status === "error") {
    return (
      <StatePanel
        icon={TriangleAlert}
        title="Settings could not be loaded"
        action={<Button variant="outline" onClick={() => { profile.reload(); statuses.reload(); }}>Try again</Button>}
      >
        <p>Check your connection, then try again.</p>
      </StatePanel>
    );
  }
  if (profile.status === "loading" || statuses.status === "loading") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  const { profile: p } = profile.data;

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Profile" description="Set by the agency. A client can read these but not change them.">
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Detail label="Client" value={p.clientName} />
          <Detail label="Company" value={p.companyName} />
          <Detail label="Website" value={p.websiteUrl} />
        </dl>
      </Panel>

      <Panel title="Preferences" description="These change on screen in the demo, but nothing is saved: there is no database behind it.">
        <PreferencesForm profile={p} disabled={false} />
      </Panel>

      <Panel title="Integrations" description="Connection status for each platform. Accounts are connected by the agency.">
        <ul className="divide-y">
          {statuses.data.map((s) => (
            <li key={s.provider} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{s.label}</p>
                <p className="text-xs text-muted-foreground">
                  {s.accountName ?? "No account linked"}
                  {s.lastSuccessAt && ` | Last synced ${new Date(s.lastSuccessAt).toLocaleString("en-US")}`}
                </p>
                {s.statusMessage && <p className="mt-1 text-xs text-muted-foreground">{s.statusMessage}</p>}
              </div>
              <StatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
