import {
  Cable,
  FileText,
  Globe,
  LayoutDashboard,
  MousePointerClick,
  Mail,
  Megaphone,
  Search,
  Settings,
  Share2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; usesRange?: boolean };

// Sidebar order. Every page in the product ships in the demo.
export const mainNav: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, usesRange: true },
  { href: "/seo", label: "SEO", icon: Search, usesRange: true },
  { href: "/google-ads", label: "Google Ads", icon: MousePointerClick, usesRange: true },
  { href: "/meta-ads", label: "Meta Ads", icon: Megaphone, usesRange: true },
  { href: "/social", label: "Social Media", icon: Share2, usesRange: true },
  { href: "/email", label: "Email Marketing", icon: Mail, usesRange: true },
  { href: "/website", label: "Website Analytics", icon: Globe, usesRange: true },
  { href: "/insights", label: "AI Insights", icon: Sparkles, usesRange: true },
  { href: "/reports", label: "Reports", icon: FileText, usesRange: true },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const agencyNav: NavItem[] = [{ href: "/agency", label: "Connections", icon: Cable }];

export function findNavItem(pathname: string) {
  return [...mainNav, ...agencyNav].find((item) =>
    item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}
