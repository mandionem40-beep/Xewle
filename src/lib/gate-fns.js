import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { admit, findTicket, logScan } from "@/lib/gate.server";
import { eventHasEnded, eventSummary } from "@/lib/ticket-shape";

const MAX_AGENTS = 50;
const refuse = (message, status) => Object.assign(new Error(message), { status });
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const service = (context) => context.getDb().asServiceRole;
const token = z.string().regex(/^[a-f0-9]{32}$/);
const code = z.string().min(3).max(300);

async function ownEvent(b, id, user) {
  const event = await b.entities.Event.get(id);
  if (event.created_by_id !== user.id && user.role !== "admin") throw refuse("Accès réservé à l'organisateur", 403);
  return event;
}

export const addAgent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      event_id: z.string().min(1).max(120),
      name: z.string().trim().min(1).max(60),
      phone: z.string().trim().max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await ownEvent(b, data.event_id, context.user);
    if (event.kind !== "billetterie") throw refuse("Les agents contrôlent les billets d'une billetterie", 400);
    if ((await b.entities.GateAgent.count({ event_id: event.id })) >= MAX_AGENTS) {
      throw refuse(`Vous avez déjà ${MAX_AGENTS} agents`, 409);
    }
    await b.entities.GateAgent.create({
      ...data,
      host_id: event.created_by_id,
      token: randomUUID().replaceAll("-", ""),
    });
    return { ok: true };
  });

// Un agent retiré garde son bilan, mais son lien ne fonctionne plus.
export const setAgentActive = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), active: z.boolean() }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const agent = await b.entities.GateAgent.get(data.id);
    await ownEvent(b, agent.event_id, context.user);
    await b.entities.GateAgent.update(agent.id, { active: data.active });
    return { ok: true };
  });

async function openGate(b, value) {
  const agent = asArray(await b.entities.GateAgent.filter({ token: value }, { limit: 1 }))[0];
  if (!agent?.active) return null;
  return { agent, event: await b.entities.Event.get(agent.event_id) };
}

// Le lien donne le droit de scanner, rien d'autre : ni ventes, ni liste des acheteurs.
export const getGate = createServerFn({ method: "GET" })
  .validator(z.object({ token: z.string().max(80) }))
  .handler(async ({ data, context }) => {
    if (!token.safeParse(data.token).success) return null;
    const b = service(context);
    const gate = await openGate(b, data.token);
    if (!gate) return null;
    const tally = asArray(await b.entities.GateTally.filter({ event_id: gate.event.id, agent_id: gate.agent.id }, { limit: 2 }));
    const total = (accepted) => tally.find((row) => row.accepted === accepted)?.tickets ?? 0;
    return {
      name: gate.agent.name,
      event: eventSummary(gate.event),
      ended: eventHasEnded(gate.event.event_date),
      accepted: total(true),
      refused: total(false),
    };
  });

export const scanAtGate = createServerFn({ method: "POST" })
  .validator(z.object({ token, code }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const gate = await openGate(b, data.token);
    if (!gate) throw refuse("Ce lien n'est plus actif. Demandez-en un autre à l'organisateur.", 403);
    const { agent, event } = gate;
    const ticket = await findTicket(b, data.code);
    if (ticket?.event_id === event.id) return admit(b, ticket, event, agent);
    // Le billet d'un autre événement est refusé sans révéler à qui il appartient.
    const result = ticket ? "autre_evenement" : "introuvable";
    await logScan(b, event.id, agent, { result, code: data.code });
    return { status: result, event: eventSummary(event) };
  });

export const verifyTicket = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ code }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const ticket = await findTicket(b, data.code);
    const event = ticket ? await b.entities.Event.get(ticket.event_id).catch(() => null) : null;
    if (!event) return { status: "introuvable" };
    const { id, role, full_name: name, email } = context.user;
    if (role !== "admin" && event.created_by_id !== id) return { status: "non_autorise" };
    return admit(b, ticket, event, { id, name: String(name || email || "Organisateur").slice(0, 60) });
  });
