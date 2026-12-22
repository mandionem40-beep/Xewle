import { Link } from "@tanstack/react-router";
import { CircleUserRound, Plus, ScanLine } from "lucide-react";
import Logo from "@/components/brand/Logo";
import InstallBanner from "@/components/pwa/InstallBanner";
import OrganizerNav from "@/components/nav/OrganizerNav";

const LINK =
  "hidden h-11 items-center gap-1.5 rounded-full px-3.5 text-[13px] text-plum/70 transition hover:text-plum data-[status=active]:bg-white data-[status=active]:text-plum md:inline-flex";

export default function DashboardShell({ children }) {
  return (
    <div className="paper min-h-screen">
      <header className="sticky top-0 z-40 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5">
        <div className="glass mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full p-1.5 pl-3">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <Logo title="" className="size-10 shrink-0" />
            <span className="truncate font-display text-2xl font-semibold text-plum">Xewlé</span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link to="/dashboard" className={LINK}>
              Mes événements
            </Link>
            <Link to="/verifier" className={LINK}>
              <ScanLine className="size-4" /> Scanner
            </Link>
            <Link
              to="/evenements/nouveau"
              className="btn-plum hidden h-11 items-center gap-1.5 rounded-full px-5 text-[13px] font-medium text-ivory md:inline-flex"
            >
              <Plus className="size-4" /> Nouveau
            </Link>
            <Link
              to="/profil"
              aria-label="Mon profil"
              className="grid size-11 place-items-center rounded-full text-plum/70 transition hover:text-plum active:scale-90 data-[status=active]:bg-white data-[status=active]:text-plum"
            >
              <CircleUserRound className="size-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-5 sm:pt-9 md:pb-12">
        <InstallBanner />
        {children}
      </main>
      <OrganizerNav />
    </div>
  );
}
