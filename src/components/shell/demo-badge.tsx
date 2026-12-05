import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

const EXPLANATION =
  "Every figure shown is generated sample data, not real performance for Hybrid Monks or any client.";

/**
 * The demo build's disclosure, in place of the live product's per-page notices.
 *
 * Deliberately not a tooltip. The figures are invented but the business named on them is real,
 * so the disclosure has to reach everyone: a tooltip hides it behind hover or focus, and Radix
 * tooltips do not open on touch at all, which would leave it unreachable on a phone. The short
 * label is always visible, and `DemoLine` carries the full sentence where there is room for it.
 */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-notice-soft px-2 py-1 text-xs font-semibold whitespace-nowrap text-notice",
        className,
      )}
      title={EXPLANATION}
    >
      <FlaskConical className="size-3.5 shrink-0" aria-hidden="true" />
      Demo data
    </span>
  );
}

/** The disclosure in full. Used on the dashboard and at the top of the printed report. */
export function DemoLine({ className }: { className?: string }) {
  return (
    <p
      role="note"
      className={cn("flex items-start gap-2 rounded-lg bg-notice-soft px-3 py-2 text-xs text-notice", className)}
    >
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>
        <span className="font-semibold">Demo data.</span> {EXPLANATION}
      </span>
    </p>
  );
}
