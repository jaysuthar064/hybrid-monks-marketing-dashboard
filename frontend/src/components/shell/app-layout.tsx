import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth, useCurrentUser } from "@/auth/auth-context";
import { PageSkeleton } from "@/components/metrics/panels";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

/**
 * Sends anyone who is not signed in to the login screen.
 *
 * In the live product this is only the cosmetic half of access control: the data itself is
 * protected by Row Level Security in the database, which a browser cannot bypass. The demo
 * has no database and no real data, so this is all there is.
 */
export function AppLayout() {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === "signed-out") {
    const next = location.pathname === "/" ? "" : `?next=${encodeURIComponent(location.pathname + location.search)}`;
    return <Navigate to={`/login${next}`} replace />;
  }

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-8 md:py-8">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export function RequireAgency({ children }: { children: React.ReactNode }) {
  const user = useCurrentUser();
  return user.role === "agency" ? children : <Navigate to="/" replace />;
}
