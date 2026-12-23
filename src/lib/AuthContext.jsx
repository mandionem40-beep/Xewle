import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";

// La personne connectée, ou null. Une panne réseau est une erreur, jamais une déconnexion.
export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    const { data } = await supabase().auth.getSession();
    if (!data.session) return { user: null };
    const { data: profile, error, status } = await supabase()
      .from("profiles")
      .select("id, email, full_name, role, suspended")
      .eq("id", data.session.user.id)
      .maybeSingle();
    if (status === 401) return { user: null };
    if (error) throw error;
    return { user: profile };
  },
  staleTime: Infinity,
  retry: 1,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(authQuery);

  useEffect(() => {
    const { data: listener } = supabase().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") queryClient.setQueryData(authQuery.queryKey, { user: null });
    });
    return () => listener.subscription.unsubscribe();
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: Boolean(data?.user),
      isLoadingAuth: isPending,
      logout: async () => {
        await supabase().auth.signOut({ scope: "local" });
        // Rechargement complet : rien de la session précédente ne reste en mémoire.
        window.location.href = "/";
      },
    }),
    [data, isPending],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return context;
}
