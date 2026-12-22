import { Link } from "@tanstack/react-router";

export function NotFound({ children }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-7xl italic text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl text-plum">Page introuvable</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-plum/65">
        {children ?? "Ce lien n'existe pas ou l'événement n'est plus en ligne."}
      </p>
      <Link to="/" className="btn-plum mt-7 inline-flex h-12 items-center rounded-full px-7 text-[14px] font-medium text-ivory">
        Retour à l'accueil
      </Link>
    </div>
  );
}
