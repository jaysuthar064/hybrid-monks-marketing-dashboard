import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import { AppLayout, RequireAgency } from "@/components/shell/app-layout";
import { LoginPage } from "@/pages/login";
import { NotFoundPage } from "@/pages/not-found";

// Chart-heavy pages load on demand to keep the first download small.
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const ModulePage = lazy(() => import("@/pages/module"));
const InsightsPage = lazy(() => import("@/pages/insights"));
const ReportsPage = lazy(() => import("@/pages/reports"));
const SettingsPage = lazy(() => import("@/pages/settings"));
const AgencyPage = lazy(() => import("@/pages/agency"));

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "seo", element: <ModulePage moduleKey="seo" title="SEO" /> },
      { path: "google-ads", element: <ModulePage moduleKey="google-ads" title="Google Ads" /> },
      { path: "meta-ads", element: <ModulePage moduleKey="meta-ads" title="Meta Ads" /> },
      { path: "social", element: <ModulePage moduleKey="social" title="Social Media" /> },
      { path: "email", element: <ModulePage moduleKey="email" title="Email Marketing" /> },
      { path: "website", element: <ModulePage moduleKey="website" title="Website Analytics" /> },
      { path: "insights", element: <InsightsPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "agency", element: <RequireAgency><AgencyPage /></RequireAgency> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
