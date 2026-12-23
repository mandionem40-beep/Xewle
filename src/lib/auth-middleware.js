import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { createDb } from "@/lib/db.server";
import { accessToken } from "@/lib/supabase";

// Chaque fonction serveur reçoit `context.getDb()`, créé seulement si elle s'en sert.
const withDb = (next, request = getRequest()) => {
  let db;
  return next({ context: { getDb: () => (db ??= createDb(request)) } });
};

// Joint la session de la personne connectée à chaque appel.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = typeof window === "undefined" ? null : await accessToken();
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(({ next }) => withDb(next));

export const dbRequestMiddleware = createMiddleware({ type: "request" }).server(({ next, request }) =>
  withDb(next, request),
);

// À ajouter aux fonctions réservées aux personnes connectées ; fournit `context.user`.
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next, context }) => {
  const user = await context.getDb().currentUser();
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  if (user.suspended) {
    setResponseStatus(403);
    throw Object.assign(new Error("Votre compte est suspendu. Contactez Xéwlé."), { status: 403 });
  }
  return next({ context: { user } });
});

// Réservé au super administrateur.
export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([requireUser])
  .server(({ next, context }) => {
    if (context.user.role !== "admin") {
      setResponseStatus(403);
      throw Object.assign(new Error("Accès réservé"), { status: 403 });
    }
    return next();
  });
