import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireSignedIn } from "@/components/auth/AuthGate";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}