import { Bell, LogOut, Settings } from "lucide-react";
import { useTransition } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "@/auth/auth-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RANGES, parseRange } from "@/lib/metrics";
import { findNavItem } from "./nav-config";

export function PageTitle() {
  const { pathname } = useLocation();
  return <h1 className="min-w-0 truncate text-base font-semibold sm:text-lg">{findNavItem(pathname)?.label ?? "MarketingHub"}</h1>;
}

export function DateRangeSelect() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [pending, startTransition] = useTransition();

  if (!findNavItem(pathname)?.usesRange) return null;
  const current = parseRange(params.get("range") ?? undefined).key;

  return (
    <Select
      value={current}
      onValueChange={(value) => {
        const next = new URLSearchParams(params);
        next.set("range", value);
        startTransition(() => navigate(`${pathname}?${next.toString()}`, { replace: true, preventScrollReset: true }));
      }}
    >
      <SelectTrigger className="w-32 sm:w-40" aria-label="Date range" aria-busy={pending}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {RANGES.map((r) => (
          <SelectItem key={r.key} value={r.key}>
            {r.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Notifications() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="Notifications">
          <Bell aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-4">
        <p className="text-sm font-medium">No alerts yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Alerts appear here when a sync fails or a metric crosses a threshold.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserMenu({ email, role, name }: { email: string; role: string; name: string | null }) {
  const { signOut } = useAuth();
  const [pending, startTransition] = useTransition();
  const initials = (name ?? email).slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="rounded-full" aria-label="Account menu">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {initials}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-sm font-medium text-foreground">{name ?? email}</span>
          <span className="truncate text-xs font-normal text-muted-foreground">
            {email} ({role === "agency" ? "Agency" : "Client"})
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings aria-hidden="true" /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem disabled={pending} onSelect={() => startTransition(() => signOut())}>
          <LogOut aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
