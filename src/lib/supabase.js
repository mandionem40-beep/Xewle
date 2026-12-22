import { createClient } from "@supabase/supabase-js";

let client;

// Session du navigateur. La clé publique ne donne accès à rien sans connexion.
export const supabase = () =>
  (client ??= createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
    // Les liens reçus par e-mail doivent marcher même ouverts dans un autre navigateur.
    auth: { flowType: "implicit", storageKey: "xewle.session" },
  }));

export async function accessToken() {
  const { data } = await supabase().auth.getSession();
  return data.session?.access_token ?? null;
}
