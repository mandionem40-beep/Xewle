import { useRouter } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();
  if (import.meta.env.DEV) console.error(error);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-5 text-center">
      <h1 className="font-display text-3xl text-plum">La page n'a pas pu s'afficher</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-plum/65">
        Vérifiez votre connexion internet, puis réessayez.
      </p>
      <button
        type="button"
        onClick={() => router.invalidate()}
        className="btn-plum mt-7 inline-flex h-12 items-center gap-2 rounded-full px-7 text-[14px] font-medium text-ivory"
      >
        <RefreshCw className="size-4" /> Réessayer
      </button>
      <a href="/" className="mt-4 text-[13px] text-plum/65 underline underline-offset-4">
        Retour à l'accueil
      </a>
    </div>
  );
}
