import { redirect } from "@tanstack/react-router";
import { readPeriod } from "@/lib/periods";
import { getReport } from "@/lib/pilot-fns";

// Les sections ne chargent rien pour un compte ordinaire : l'accueil affiche « Espace réservé ».
export const adminOnly = ({ context }) => {
  if (context.user.role !== "admin") throw redirect({ to: "/admin" });
};

export const withReport = {
  loaderDeps: ({ search }) => ({ days: readPeriod(search.jours) }),
  loader: ({ deps, context }) => (context.user.role === "admin" ? getReport({ data: { days: deps.days } }) : null),
  staleTime: 20_000,
};
