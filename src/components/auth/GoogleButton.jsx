import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { authMessage } from "@/lib/auth-messages";
import { authUrl } from "@/lib/authReturnTo";
import { supabase } from "@/lib/supabase";

// Tant que Google n'est pas activé dans Supabase, le bouton reste caché : il mènerait à une page d'erreur.
export function useGoogleEnabled() {
  const { data } = useQuery({
    queryKey: ["auth", "google"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      });
      if (!response.ok) throw new Error("Réglages de connexion indisponibles");
      return (await response.json()).external?.google === true;
    },
    staleTime: Infinity,
    retry: 1,
  });
  return data === true;
}

export function GoogleButton({ returnTo, onError, className = "" }) {
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: authUrl("/login", returnTo) },
    });
    if (!error) return;
    setBusy(false);
    onError(authMessage(error, "La connexion avec Google a échoué."));
  };

  return (
    <button
      type="button"
      onClick={start}
      disabled={busy}
      className={`btn-glass inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-plum/15 px-6 text-sm font-medium text-plum ${className}`}
    >
      {busy ? <LoaderCircle className="size-5 animate-spin" /> : <GoogleIcon className="size-5" />}
      Continuer avec Google
    </button>
  );
}
