import { Briefcase, Eye } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth, type Role } from "@/auth/auth-context";
import { cn } from "@/lib/utils";

const OPTIONS: { role: Role; label: string; icon: LucideIcon; hint: string }[] = [
  { role: "client", label: "Client", icon: Eye, hint: "See exactly what a client sees: ten pages, no connection settings." },
  { role: "agency", label: "Agency", icon: Briefcase, hint: "The agency's own view, which adds the Connections page." },
];

/**
 * Switches between the two roles the product supports, so the demo can show the permission
 * split that is one of its selling points.
 *
 * Two toggle buttons in a labelled group rather than a tablist: these change the whole app's
 * view, not a panel within the page. State is set directly on click, so rapid clicking can
 * never leave it mid-transition.
 */
export function RoleToggle({ className }: { className?: string }) {
  const { role, setRole } = useAuth();

  return (
    <div
      role="group"
      aria-label="Preview as"
      className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted p-0.5", className)}
    >
      {OPTIONS.map(({ role: value, label, icon: Icon, hint }) => {
        const active = role === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setRole(value)}
            aria-pressed={active}
            title={hint}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
