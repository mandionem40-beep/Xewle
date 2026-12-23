import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { computeFinances } from "@/lib/finance";
import { forget } from "@/lib/memo";
import { activePlan, loadPricing, planRates } from "@/lib/plans";

// La caisse de Xéwlé : réservée au super administrateur.
const refuse = (message, status) => Object.assign(new Error(message), { status });
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);

function cashier(context) {
  if (context.user.role !== "admin") throw refuse("Accès réservé", 403);
  return context.getDb().asServiceRole;
}

async function lookup(b, entity, ids) {
  const found = await Promise.all([...new Set(ids.filter(Boolean))].map((id) => b.entities[entity].get(id).catch(() => null)));
  return Object.fromEntries(found.filter(Boolean).map((item) => [item.id, item]));
}

export const getCashDesk = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") return { payments: [], withdrawals: [] };
    const b = cashier(context);
    const waiting = [{ collected_by: "plateforme", status: "en_attente" }, { sort: "created_date", limit: 50 }];
    const [gifts, tickets, requests] = await Promise.all([
      b.entities.Gift.filter(...waiting),
      b.entities.Ticket.filter(...waiting),
      b.entities.Withdrawal.filter({ status: "en_attente" }, { sort: "created_date", limit: 50 }),
    ]);
    const payments = [
      ...asArray(gifts).map((gift) => ({ ...gift, kind: "Gift", payer: gift.sender_name, label: "Cadeau ou don" })),
      ...asArray(tickets).map((ticket) => ({
        ...ticket,
        kind: "Ticket",
        amount: ticket.price,
        payer: `${ticket.buyer_first_name} ${ticket.buyer_last_name || ""}`.trim(),
        label: `Billet ${ticket.ticket_type_name || ""}`.trim(),
      })),
    ].sort((first, second) => first.created_date.localeCompare(second.created_date));

    const withdrawals = asArray(requests);
    const [events, hosts, finances] = await Promise.all([
      lookup(b, "Event", payments.map((item) => item.event_id)),
      lookup(b, "User", withdrawals.map((item) => item.host_id)),
      Promise.all(withdrawals.map((item) => computeFinances(b, item.host_id))),
    ]);

    return {
      payments: payments.map(({ id, kind, payer, label, amount, method, reference, phone, created_date, event_id }) => ({
        id,
        kind,
        payer,
        label,
        amount: Number(amount) || 0,
        method,
        reference: reference || "",
        phone: phone || "",
        created_date,
        event: events[event_id]?.names || "",
      })),
      withdrawals: withdrawals.map(({ id, amount, method, phone, reference, created_date, host_id }, index) => ({
        id,
        amount: Number(amount) || 0,
        method,
        phone,
        reference: reference || "",
        created_date,
        organizer: hosts[host_id]?.full_name || hosts[host_id]?.email || "Organisateur inconnu",
        email: hosts[host_id]?.email || "",
        covered: finances[index].balance >= 0,
        collected: finances[index].net,
        remaining: finances[index].balance,
      })),
    };
  });

export const decidePayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ kind: z.enum(["Gift", "Ticket"]), id: z.string().min(1).max(120), accept: z.boolean() }))
  .handler(async ({ data, context }) => {
    const b = cashier(context);
    const isTicket = data.kind === "Ticket";
    const record = await b.entities[data.kind].get(data.id);
    if (record.collected_by !== "plateforme") throw refuse("Ce paiement n'est pas encaissé par Xéwlé", 409);

    let values = { status: "annule" };
    if (data.accept) {
      const [pricing, activations] = await Promise.all([
        loadPricing(b),
        b.entities.PlanActivation.filter({ host_id: record.host_id }, { limit: 100 }),
      ]);
      const rates = planRates(pricing, activePlan(asArray(activations), record.event_id));
      const amount = Number(isTicket ? record.price : record.amount) || 0;
      values = {
        status: isTicket ? "valide" : "recu",
        fee: Math.round((amount * (isTicket ? rates.tickets : rates.gifts)) / 100),
      };
    }
    // Le changement ne passe que si le paiement attend encore : un double appui ne compte jamais deux fois.
    const result = await b.entities[data.kind].updateMany({ id: record.id, status: "en_attente" }, { $set: values });
    if (result.updated !== 1) throw refuse("Ce paiement a déjà été traité", 409);
    const event = await b.entities.Event.get(record.event_id).catch(() => null);
    if (event) forget(`event:${event.slug}`);
    return { ok: true };
  });

export const decideWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), accept: z.boolean(), note: z.string().trim().max(200).optional() }))
  .handler(async ({ data, context }) => {
    const b = cashier(context);
    const request = await b.entities.Withdrawal.get(data.id);
    if (data.accept) {
      const { balance } = await computeFinances(b, request.host_id);
      if (balance < 0) throw refuse("L'argent encaissé ne couvre pas ce retrait", 409);
    }
    const result = await b.entities.Withdrawal.updateMany(
      { id: request.id, status: "en_attente" },
      {
        $set: {
          status: data.accept ? "traite" : "refuse",
          processed_at: new Date().toISOString(),
          note: data.note || "",
        },
      },
    );
    if (result.updated !== 1) throw refuse("Cette demande a déjà été traitée", 409);
    return { ok: true };
  });
