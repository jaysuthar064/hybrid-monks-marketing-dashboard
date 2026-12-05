import { useCurrentUser } from "@/auth/auth-context";
import { AgencySection, SidebarBody } from "./sidebar-body";

export function Sidebar() {
  const user = useCurrentUser();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 bg-sidebar text-sidebar-foreground lg:block print:hidden">
      <SidebarBody agencySlot={user.role === "agency" ? <AgencySection /> : null} />
    </aside>
  );
}
