// Destination après la connexion. Contrôle de sécurité, gardé à un seul endroit : le chemin doit rester
// sur le site, commencer par un seul « / » et ne contenir aucun « \\ » (sinon « //site-pirate.com » passerait).
const AUTH_PAGES = new Set(["/login", "/register", "/forgot-password", "/reset-password"]);

function sanitizeReturnTo(raw) {
  if (!raw || typeof window === "undefined") return "/";
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return "/";
    if (AUTH_PAGES.has(url.pathname.replace(/\/+$/, "") || "/")) return "/";
    const path = url.pathname + url.search;
    return !path.startsWith("/") || path.startsWith("//") || path.includes("\\") ? "/" : path;
  } catch {
    return "/";
  }
}

export function safeReturnTo() {
  if (typeof window === "undefined") return "/";
  const path = sanitizeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));
  // Sans destination précise, on arrive dans son espace et non sur la page vitrine.
  return path === "/" ? "/dashboard" : path;
}

// Sans destination précise, le super administrateur arrive sur l'accueil de son panneau.
export const homeFor = (user, returnTo) => (user?.role === "admin" && returnTo === "/dashboard" ? "/admin" : returnTo);

export const returnToSearch = (returnTo) => (returnTo && returnTo !== "/" ? { returnTo } : {});

// Adresse complète d'une page de compte, pour les liens envoyés par e-mail et le retour de Google.
export const authUrl = (path, returnTo) =>
  `${window.location.origin}${path}?${new URLSearchParams(returnToSearch(returnTo))}`.replace(/\?$/, "");
