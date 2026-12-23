import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { refreshCheckout, startCheckout } from "@/lib/checkout.server";
import { normalizeTicketCode, SEAT_HOLD_MS } from "@/lib/event-utils";
import { planLabel } from "@/lib/plans";

const refuse = (message, status) => Object.assign(new Error(message), { status });
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const service = (context) => context.getDb().asServiceRole;
const byId = z.object({ id: z.string().min(1).max(120) });

// Page de retour : l'identifiant, impossible à deviner, ne donne que l'état du paiement et la suite.
export const getPayment = createServerFn({ method: "GET" })
  .validator(byId)
  .handler(async ({ data, context }) => {
    const b = service(context);
    const checkout = await b.entities.Checkout.get(data.id).catch(() => null);
    if (!checkout) return null;
    const status = await refreshCheckout(b, checkout);
    const target =
      checkout.kind === "Test" ? null : await b.entities[checkout.kind].get(checkout.target_id).catch(() => null);
    const event =
      target?.event_id && checkout.kind !== "Ticket" ? await b.entities.Event.get(target.event_id).catch(() => null) : null;
    return {
      status,
      kind: checkout.kind,
      amount: Number(checkout.amount),
      label: checkout.label || "",
      mode: checkout.mode,
      url: status === "ouvert" ? checkout.url : "",
      code: checkout.kind === "Ticket" ? target?.code || "" : "",
      slug: event?.slug || "",
    };
  });

export const payTicket = createServerFn({ method: "POST" })
  .validator(z.object({ code: z.string().min(3).max(120) }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const ticket = asArray(await b.entities.Ticket.filter({ code_key: normalizeTicketCode(data.code) }, { limit: 1 }))[0];
    if (!ticket || ticket.collected_by !== "plateforme" || ticket.status !== "en_attente") {
      throw refuse("Ce billet n'attend aucun paiement en ligne", 409);
    }
    if (Date.now() - new Date(ticket.created_date).getTime() > SEAT_HOLD_MS) {
      throw refuse("La réservation a expiré. Reprenez un billet sur la page de l'événement.", 410);
    }
    return {
      url: await startCheckout(b, {
        kind: "Ticket",
        targetId: ticket.id,
        amount: Number(ticket.price),
        label: `Billet ${ticket.ticket_type_name || ""}`.trim(),
      }),
    };
  });

export const payPlan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(byId)
  .handler(async ({ data, context }) => {
    const b = service(context);
    const request = await b.entities.PlanActivation.get(data.id);
    if (request.host_id !== context.user.id) throw refuse("Accès réservé", 403);
    if (request.status !== "en_attente") throw refuse("Cette formule est déjà réglée", 409);
    return {
      url: await startCheckout(b, {
        kind: "PlanActivation",
        targetId: request.id,
        amount: Number(request.price),
        label: planLabel(request.plan),
      }),
    };
  });

const cashier = (context) => {
  if (context.user.role !== "admin") throw refuse("Accès réservé", 403);
  return service(context);
};

export const TEST_AMOUNT = 500;

export const testGateway = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => ({
    url: await startCheckout(cashier(context), { kind: "Test", amount: TEST_AMOUNT, label: "Paiement de contrôle Xéwlé" }),
  }));

// Rattrape les paiements dont la notification n'est jamais arrivée.
export const recheckPayments = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = cashier(context);
    const open = asArray(
      await b.entities.Checkout.filter(
        { status: "ouvert", created_date: { $gt: new Date(Date.now() - 3 * 86400000).toISOString() } },
        { sort: "-created_date", limit: 40 },
      ),
    );
    const results = await Promise.all(open.map((checkout) => refreshCheckout(b, checkout)));
    return { found: results.filter((status) => status === "paye" || status === "doublon").length };
  });
