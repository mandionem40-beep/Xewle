import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { requireSignedIn } from "@/components/auth/AuthGate";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = Route.useRouteContext();
  const pathname = useLocation({ select: (location) => location.pathname });

  if (user.suspended) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div>
          <h1 className="font-display text-2xl text-plum">Compte suspendu</h1>
          <p className="mt-2 max-w-sm text-[14px] text-plum/70">Contactez Xéwlé pour en savoir plus.</p>
        </div>
      </main>
    );
  }
  // L'administration a son propre menu.
  if (/^\/admin(\/|$)/.test(pathname)) return <Outlet />;
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}