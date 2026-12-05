import { Link } from "react-router";
import { NavLinks } from "./nav-links";

// Shared by the desktop sidebar and the mobile menu sheet.

export function SidebarBody({ onNavigate, agencySlot }: { onNavigate?: () => void; agencySlot?: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-5">
        <Link to="/" onClick={onNavigate} className="block rounded-md focus-visible:outline-2 focus-visible:outline-sidebar-ring">
          <img src="/brand/wordmark-light.png" alt="Hybrid Monks" width={1452} height={637} className="h-auto w-40" />
        </Link>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3">
        <NavLinks group="main" onNavigate={onNavigate} />
        {agencySlot}
      </nav>
      <p className="px-5 py-5 text-xs text-sidebar-foreground/80">MarketingHub · demo</p>
    </div>
  );
}

export function AgencySection({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="mt-6 border-t border-sidebar-border pt-4">
      <p className="px-3 pb-2 text-xs font-medium text-sidebar-foreground/80">Agency</p>
      <NavLinks group="agency" onNavigate={onNavigate} />
    </div>
  );
}
