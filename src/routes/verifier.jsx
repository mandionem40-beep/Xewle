import Logo from "@/components/brand/Logo";
import { createFileRoute, Link } from "@tanstack/react-router";
import OrganizerNav from "@/components/nav/OrganizerNav";
import { useAuth } from "@/lib/AuthContext";
import { verifyTicket } from "@/lib/gate-fns";
import VerifyPanel from "@/components/verify/VerifyPanel";

export const Route = createFileRoute("/verifier")({
  head: () => ({
    meta: [
      { title: "Vérifier un ticket · Xéwlé" },
      {
        name: "description",
        content: "Contrôle d'entrée : scannez ou saisissez le code d'un billet pour le valider.",
      },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <header className="plum-gradient grain text-ivory">
        <div className="mx-auto flex max-w-md items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-lg tracking-[0.06em] text-ivory">
            <span className="inline-flex items-center gap-2">
              <Logo title="" className="size-9" />
              <span className="font-display text-xl font-semibold tracking-normal text-ivory">Xéwlé</span>
            </span>
          </Link>
          <span className="eyebrow text-gold-soft">Contrôle d'entrée</span>
        </div>
      </header>

      <main className="mx-auto max-w-md px-5 py-8">
        <h1 className="font-display text-3xl text-plum">Vérifier un ticket</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-plum/55">
          Scannez le QR code du billet ou saisissez son code. Un ticket ne peut être validé qu'une
          seule fois.
        </p>

        <div className="mt-6">
          {isAuthenticated ? (
            <VerifyPanel verify={(code) => verifyTicket({ data: { code } })} />
          ) : isLoadingAuth ? null : (
            <div className="surface-card rounded-3xl p-6 text-center">
              <p className="text-[14px] leading-relaxed text-plum/75">
                Agent à l'entrée ? Ouvrez le lien que l'organisateur vous a envoyé. Organisateur ? Connectez-vous.
              </p>
              <Link
                to="/login"
                search={{ returnTo: "/verifier" }}
                className="btn-plum mt-5 inline-flex h-12 w-full items-center justify-center rounded-full text-[14px] font-medium text-ivory"
              >
                Se connecter pour scanner
              </Link>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-[11px] text-plum/40">
          Réservé au contrôle à l'entrée ·{" "}
          <Link to="/" className="underline">
            Retour à l'accueil
          </Link>
        </p>
      </main>
      <OrganizerNav />
    </div>
  );
}