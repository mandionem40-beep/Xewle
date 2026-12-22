import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, KeyRound, LogOut, ScanLine, Shield, Tag, CalendarHeart } from "lucide-react";
import InstallButton from "@/components/pwa/InstallButton";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/profil")({
  head: () => ({ meta: [{ title: "Mon profil · Xewlé" }] }),
  component: ProfilePage,
});

function Row({ icon: Icon, label, hint, ...link }) {
  return (
    <Link {...link} className="flex items-center gap-3.5 px-4 py-3.5 transition active:bg-plum/5 sm:px-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/15 text-plum">
        <Icon className="size-[1.1rem]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] text-plum">{label}</span>
        {hint ? <span className="block text-[11px] text-plum/55">{hint}</span> : null}
      </span>
      <ChevronRight className="size-4 shrink-0 text-plum/35" />
    </Link>
  );
}

function ProfilePage() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();
  const name = (user.full_name || "").trim() || "Mon compte";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <section className="plum-gradient grain flex items-center gap-4 rounded-3xl p-6 text-ivory">
        <span className="grid size-16 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-2xl uppercase text-gold-soft">
          {name[0]}
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl">{name}</h1>
          <p className="mt-0.5 truncate text-[12px] text-ivory/65">{user.email}</p>
        </div>
      </section>

      <nav aria-label="Mon compte" className="surface-card divide-y divide-plum/10 overflow-hidden rounded-3xl">
        <Row to="/dashboard" icon={CalendarHeart} label="Mes événements" hint="Réponses, ventes et solde" />
        <Row to="/verifier" icon={ScanLine} label="Scanner les billets" hint="Contrôle à l'entrée" />
        <Row to="/tarifs" icon={Tag} label="Tarifs et commissions" />
        <Row to="/forgot-password" icon={KeyRound} label="Changer mon mot de passe" hint="Un lien vous est envoyé par e-mail" />
        {user.role === "admin" ? (
          <Row to="/admin" icon={Shield} label="Administration" hint="Réservé aux administrateurs" />
        ) : null}
      </nav>

      <InstallButton className="btn-gold flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold text-[14px] font-medium text-plum-deep" />
      <button
        type="button"
        onClick={() => logout()}
        className="btn-glass flex h-12 w-full items-center justify-center gap-2 rounded-full border border-plum/15 text-[14px] text-plum"
      >
        <LogOut className="size-4" /> Se déconnecter
      </button>
    </div>
  );
}
