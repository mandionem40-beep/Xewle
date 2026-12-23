import { useEffect, useState } from "react";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeft,
  CalendarHeart,
  Crown,
  Home,
  LogOut,
  MapPinned,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  UsersRound,
  WalletCards,
} from "lucide-react";
import Logo from "@/components/brand/Logo";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { PERIODS } from "@/lib/periods";

const SECTIONS = [
  { to: "/admin", label: "Accueil", icon: Home, exact: true, period: true },
  { to: "/admin/argent", label: "Argent", icon: WalletCards, period: true, badge: "refunds" },
  { to: "/admin/retraits", label: "Retraits", icon: ArrowDownToLine, badge: "withdrawals" },
  { to: "/admin/utilisateurs", label: "Utilisateurs", icon: UsersRound },
  { to: "/admin/evenements", label: "Événements", icon: CalendarHeart },
  { to: "/admin/formules", label: "Formules", icon: Crown, period: true },
  { to: "/admin/carte", label: "Carte", icon: MapPinned, period: true },
  { to: "/admin/activite", label: "Activité", icon: Activity },
  { to: "/admin/reglages", label: "Réglages", icon: Settings },
];
const MOBILE = ["/admin", "/admin/argent", "/admin/retraits", "/admin/utilisateurs"];

const Badge = ({ count, className = "" }) =>
  count ? (
    <span className={`grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-plum-deep ${className}`}>
      {count > 99 ? "99+" : count}
    </span>
  ) : null;

function RailLink({ item, badges, open, search }) {
  const { icon: Icon, to, exact, label, badge } = item;
  return (
    <Link
      to={to}
      search={search}
      activeOptions={{ exact: Boolean(exact), includeSearch: false }}
      aria-label={label}
      className={`group relative flex h-12 items-center gap-3.5 rounded-2xl text-ivory/75 transition hover:bg-ivory/10 hover:text-ivory data-[status=active]:bg-ivory data-[status=active]:text-plum ${
        open ? "px-4" : "justify-center"
      }`}
    >
      <Icon className="size-[1.35rem] shrink-0" strokeWidth={1.8} />
      {open ? <span className="flex-1 truncate text-[14px]">{label}</span> : null}
      <Badge count={badges[badge]} className={open ? "" : "absolute right-1 top-1"} />
      {open ? null : (
        <span className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-xl bg-plum-deep px-3 py-1.5 text-[13px] text-ivory opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {label}
        </span>
      )}
    </Link>
  );
}

export default function AdminShell({ badges, days, children }) {
  const router = useRouter();
  const { logout, user } = useAuth();
  const pathname = useLocation({ select: (location) => location.pathname.replace(/\/$/, "") });
  const [open, setOpen] = useState(true);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const current = SECTIONS.find((item) => item.to === pathname) ?? SECTIONS[0];
  const search = days === 30 ? {} : { jours: days };

  useEffect(() => {
    try {
      setOpen(localStorage.getItem("xewle.admin.menu") !== "reduit");
    } catch {
      setOpen(true);
    }
  }, []);

  // Les chiffres se mettent à jour seuls tant que l'écran est regardé.
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && router.invalidate(), 60_000);
    return () => clearInterval(timer);
  }, [router]);

  const toggle = () => {
    setOpen(!open);
    try {
      localStorage.setItem("xewle.admin.menu", open ? "reduit" : "ouvert");
    } catch {
      // Sans mémoire du navigateur, le menu revient simplement ouvert.
    }
  };
  const refresh = async () => {
    setBusy(true);
    await router.invalidate();
    setBusy(false);
  };

  return (
    <div className="paper min-h-screen lg:flex">
      <aside
        className={`plum-gradient sticky top-0 z-40 hidden h-screen shrink-0 flex-col p-3 transition-[width] duration-300 lg:flex ${open ? "w-60" : "w-[4.75rem]"}`}
      >
        <Link to="/admin" search={search} className={`flex h-14 items-center gap-3 ${open ? "px-2" : "justify-center"}`}>
          <Logo title="Xéwlé" className="size-10 shrink-0" />
          {open ? <span className="font-display text-2xl font-semibold text-ivory">Xéwlé</span> : null}
        </Link>
        <nav aria-label="Administration" className="mt-4 flex flex-1 flex-col gap-1">
          {SECTIONS.map((item) => (
            <RailLink key={item.to} item={item} badges={badges} open={open} search={search} />
          ))}
        </nav>
        <div className="flex flex-col gap-1 border-t border-ivory/15 pt-3">
          <RailLink item={{ to: "/dashboard", label: "Mes événements", icon: ArrowLeft }} badges={{}} open={open} />
          <button
            type="button"
            onClick={toggle}
            aria-label={open ? "Réduire le menu" : "Agrandir le menu"}
            className={`flex h-11 items-center gap-3.5 rounded-2xl text-[13px] text-ivory/70 transition hover:bg-ivory/10 hover:text-ivory ${open ? "px-4" : "justify-center"}`}
          >
            {open ? <PanelLeftClose className="size-5" /> : <PanelLeftOpen className="size-5" />}
            {open ? "Réduire" : null}
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-plum/10 bg-ivory/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
            <Logo title="" className="size-10 shrink-0 lg:hidden" />
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-2xl text-plum">{current.label}</h1>
            </div>
            {current.period ? (
              <div role="group" aria-label="Période" className="order-last flex w-full rounded-full bg-plum/[0.07] p-1 sm:order-none sm:w-auto">
                {PERIODS.map((period) => (
                  <Link
                    key={period.days}
                    to={pathname || "/admin"}
                    search={period.days === 30 ? {} : { jours: period.days }}
                    replace
                    aria-current={period.days === days ? "true" : undefined}
                    className={`flex h-9 flex-1 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[13px] transition sm:flex-none ${
                      period.days === days ? "bg-white font-medium text-plum shadow-sm" : "text-plum/70 hover:text-plum"
                    }`}
                  >
                    {period.label}
                  </Link>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              onClick={refresh}
              aria-label="Actualiser les chiffres"
              className="btn-glass grid size-11 shrink-0 place-items-center rounded-full border border-plum/15 text-plum"
            >
              <RefreshCw className={`size-[1.1rem] ${busy ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl space-y-5 px-4 pb-32 pt-5 sm:px-6 lg:pb-12">{children}</main>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <nav aria-label="Administration" className="glass pointer-events-auto mx-auto grid max-w-md grid-cols-5 gap-0.5 rounded-full p-1.5">
          {SECTIONS.filter((item) => MOBILE.includes(item.to)).map(({ to, label, icon: Icon, exact, badge }) => (
            <Link
              key={to}
              to={to}
              search={search}
              activeOptions={{ exact: Boolean(exact), includeSearch: false }}
              className="relative flex h-[3.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-full text-[10.5px] text-plum/75 transition active:scale-95 data-[status=active]:bg-plum data-[status=active]:font-medium data-[status=active]:text-ivory"
            >
              <Icon className="size-5" strokeWidth={1.8} />
              <span className="max-w-full truncate tracking-tight">{label}</span>
              <Badge count={badges[badge]} className="absolute right-1.5 top-0" />
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setMenu(true)}
            className={`flex h-[3.25rem] flex-col items-center justify-center gap-1 rounded-full text-[11px] ${
              MOBILE.includes(current.to) ? "text-plum/75" : "bg-plum font-medium text-ivory"
            }`}
          >
            <Menu className="size-5" strokeWidth={1.8} />
            Menu
          </button>
        </nav>
      </div>

      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent className="max-h-[85vh] overflow-y-auto border-plum/10 bg-ivory sm:max-w-md">
          <DialogTitle className="font-display text-2xl text-plum">Administration</DialogTitle>
          <DialogDescription className="truncate text-[13px] text-plum/65">{user?.email}</DialogDescription>
          <div className="grid grid-cols-3 gap-2.5">
            {SECTIONS.map(({ to, label, icon: Icon, badge, exact }) => (
              <Link
                key={to}
                to={to}
                search={search}
                onClick={() => setMenu(false)}
                activeOptions={{ exact: Boolean(exact), includeSearch: false }}
                className="surface-card relative flex h-24 flex-col items-center justify-center gap-2 rounded-2xl text-[13px] text-plum data-[status=active]:bg-none data-[status=active]:bg-plum data-[status=active]:text-ivory"
              >
                <Icon className="size-6" strokeWidth={1.7} />
                {label}
                <Badge count={badges[badge]} className="absolute right-2 top-2" />
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/dashboard" className="btn-glass flex h-12 items-center justify-center gap-2 rounded-full border border-plum/15 text-[13px] text-plum">
              <ArrowLeft className="size-4" /> Mes événements
            </Link>
            <button type="button" onClick={() => logout()} className="btn-glass flex h-12 items-center justify-center gap-2 rounded-full border border-plum/15 text-[13px] text-plum">
              <LogOut className="size-4" /> Quitter
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
