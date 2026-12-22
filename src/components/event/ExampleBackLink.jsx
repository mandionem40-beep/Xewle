import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

// Bouton de retour vers la page d'accueil, affiché sur les pages d'exemple.
export default function ExampleBackLink() {
  return (
    <Link
      to="/"
      aria-label="Retour à l'accueil"
      className="fixed left-3 top-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-ivory/25 bg-plum-deep/70 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-ivory shadow-[0_10px_24px_-14px_rgba(0,0,0,0.9)] backdrop-blur-md transition hover:border-gold/60 hover:text-gold sm:left-6 sm:top-6 sm:text-[11px]"
    >
      <ArrowLeft className="size-3.5" />
      Accueil
    </Link>
  );
}