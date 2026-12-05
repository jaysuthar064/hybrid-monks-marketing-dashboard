import { Link, useLocation } from "react-router";
import { cn } from "@/lib/utils";
import { agencyNav, findNavItem, mainNav } from "./nav-config";

export function NavLinks({ group, onNavigate }: { group: "main" | "agency"; onNavigate?: () => void }) {
  const items = group === "main" ? mainNav : agencyNav;
  const { pathname } = useLocation();
  const active = findNavItem(pathname)?.href;

  return (
    <ul className="flex flex-col gap-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const isActive = active === href;
        return (
          <li key={href}>
            <Link
              to={href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-ring"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
