import { FlaskConical } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const EXPLANATION =
  "This is a product demo. Every figure shown is generated sample data, not real performance for Hybrid Monks or any client.";

/**
 * The demo build's one piece of disclosure, in place of the live product's ten per-page
 * notices. It is deliberately always visible: the figures are invented but the business
 * named on them is real, which is the combination that could otherwise mislead someone.
 *
 * The label stays on one line (compact-label rule); the full sentence is reachable by
 * pointer, keyboard focus and screen reader, never hover alone.
 */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-md bg-notice-soft px-2 py-1 text-xs font-semibold whitespace-nowrap text-notice",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-notice",
          className,
        )}
        aria-label={EXPLANATION}
      >
        <FlaskConical className="size-3.5 shrink-0" aria-hidden="true" />
        Demo data
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-pretty">{EXPLANATION}</TooltipContent>
    </Tooltip>
  );
}

/** The same disclosure as a full sentence, for the report header and other printed output. */
export function DemoLine({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-lg bg-notice-soft px-3 py-2 text-xs text-notice", className)}>
      <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>
        <span className="font-semibold">Demo data.</span> {EXPLANATION.replace("This is a product demo. ", "")}
      </span>
    </p>
  );
}
