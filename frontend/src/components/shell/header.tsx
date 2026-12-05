import { useCurrentUser } from "@/auth/auth-context";
import { DemoBadge } from "./demo-badge";
import { DateRangeSelect, Notifications, PageTitle, UserMenu } from "./header-controls";
import { MobileNav } from "./mobile-nav";
import { RoleToggle } from "./role-toggle";

export function Header() {
  const user = useCurrentUser();

  return (
    <header className="sticky top-0 z-20 border-b print:hidden bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="flex h-16 items-center gap-2 px-4 md:px-8">
        <MobileNav showAgency={user.role === "agency"} />
        <PageTitle />
        <DemoBadge className="hidden sm:inline-flex" />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <RoleToggle className="hidden md:inline-flex" />
          <DateRangeSelect />
          <Notifications />
          <UserMenu email={user.email} role={user.role} name={user.displayName} />
        </div>
      </div>
      {/* Narrow screens: the badge and role switch move to their own row rather than being dropped. */}
      <div className="flex items-center justify-between gap-2 border-t px-4 py-2 md:hidden">
        <DemoBadge className="sm:hidden" />
        <RoleToggle className="ml-auto" />
      </div>
    </header>
  );
}
