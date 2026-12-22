import { redirect } from "@tanstack/react-router";
import { authQuery } from "@/lib/AuthContext";

// Garde des pages sous src/routes/_authed/ : sans session, on passe par /login puis on revient ici.
// Une panne réseau n'est pas une déconnexion : elle atteint l'écran d'erreur, qui propose de réessayer.
export async function requireSignedIn({ context, location }) {
  const { user } = await context.queryClient.ensureQueryData(authQuery);
  if (user) return { user };
  throw redirect({ to: "/login", search: { returnTo: location.href }, reloadDocument: true });
}
