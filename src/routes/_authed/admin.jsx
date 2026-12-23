import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { readPeriod } from "@/lib/periods";
import { getBadges } from "@/lib/pilot-fns";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Administration · Xéwlé" }] }),
  validateSearch: (search) => (readPeriod(search.jours) === 30 ? {} : { jours: readPeriod(search.jours) }),
  loader: ({ context }) => (context.user.role === "admin" ? getBadges() : null),
  component: AdminLayout,
});

function AdminLayout() {
  const badges = Route.useLoaderData();
  const { jours } = Route.useSearch();

  if (!badges) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-5">
        <div className="surface-card max-w-md rounded-3xl p-8 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-plum/5 text-plum">
            <Lock className="size-5" />
          </span>
          <h1 className="mt-5 font-display text-2xl text-plum">Espace réservé</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-plum/70">
            Cette page est réservée au propriétaire de la plateforme Xéwlé.
          </p>
          <Link to="/dashboard" className="btn-plum mt-6 inline-flex h-11 items-center rounded-full bg-plum px-6 text-[13px] font-medium text-ivory">
            Retour à mes événements
          </Link>
        </div>
      </main>
    );
  }

  return (
    <AdminShell badges={badges} days={jours ?? 30}>
      <Outlet />
    </AdminShell>
  );
}
