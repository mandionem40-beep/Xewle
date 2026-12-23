import { refreshTarget } from "@/lib/checkout.server";
import { normalizeTicketCode } from "@/lib/event-utils";
import { eventHasEnded, eventSummary, publicTicket } from "@/lib/ticket-shape";

const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const first = async (request) => asArray(await request)[0] ?? null;

export const findTicket = async (b, code) => {
  const key = normalizeTicketCode(code);
  return key ? first(b.entities.Ticket.filter({ code_key: key }, { limit: 1 })) : null;
};

// Fait entrer la personne si son billet est valable. `gate` : { id, name } de celui qui scanne.
export async function admit(b, found, event, gate) {
  let ticket = found;
  if (ticket.status === "en_attente" && ticket.collected_by === "plateforme") {
    // Payé il y a un instant, devant la porte : on demande à l'agrégateur avant de refuser.
    if (await refreshTarget(b, "Ticket", ticket.id)) ticket = await b.entities.Ticket.get(ticket.id);
  }

  let status = { annule: "annule", utilise: "deja_utilise", en_attente: "a_payer" }[ticket.status] ?? "valide";
  let usedAt = ticket.used_at || "";
  if (eventHasEnded(event.event_date)) status = "expire";
  if (status === "valide") {
    usedAt = new Date().toISOString();
    // Deux agents peuvent scanner le même billet en même temps : un seul fait entrer.
    const { updated } = await b.entities.Ticket.updateMany(
      { id: ticket.id, status: "valide" },
      { $set: { status: "utilise", used_at: usedAt } },
    );
    if (updated !== 1) status = "deja_utilise";
  }

  const entry =
    status === "deja_utilise"
      ? await first(b.entities.Scan.filter({ ticket_id: ticket.id, result: "valide" }, { limit: 1 }))
      : null;
  await logScan(b, event.id, gate, { result: status, code: ticket.code, ticket });
  return {
    status,
    ticket: { ...publicTicket(ticket), used_at: entry?.created_date || usedAt },
    event: eventSummary(event),
    entered_by: entry?.agent_name || "",
  };
}

// Un journal indisponible ne doit jamais bloquer la file.
export async function logScan(b, eventId, gate, { result, code, ticket }) {
  try {
    await b.entities.Scan.create({
      event_id: eventId,
      agent_id: gate.id,
      agent_name: gate.name,
      result,
      code: String(code).trim().toUpperCase().slice(0, 40),
      ticket_id: ticket?.id ?? null,
      holder: ticket ? `${ticket.buyer_first_name} ${ticket.buyer_last_name || ""}`.trim() : null,
    });
  } catch (error) {
    console.error("Contrôle non journalisé", error?.message);
  }
}

export async function gateReport(b, eventId) {
  const [agents, tally, refused] = await Promise.all([
    b.entities.GateAgent.filter({ event_id: eventId }, { sort: "created_date", limit: 100 }),
    b.entities.GateTally.filter({ event_id: eventId }, { limit: 400 }),
    b.entities.Scan.filter({ event_id: eventId, result: { $ne: "valide" } }, { sort: "-created_date", limit: 150 }),
  ]);
  const rows = new Map(
    asArray(agents).map(({ id, name, phone, token, active }) => [
      id,
      { id, name, phone: phone || "", token, active, accepted: 0, refused: 0, last_scan: "" },
    ]),
  );
  for (const line of asArray(tally)) {
    // Le créateur scanne aussi avec son compte : il a sa propre ligne, sans lien.
    const row = rows.get(line.agent_id) ?? {
      id: line.agent_id,
      name: line.agent_name,
      active: true,
      accepted: 0,
      refused: 0,
      last_scan: "",
    };
    row[line.accepted ? "accepted" : "refused"] += line.tickets;
    if (line.last_scan > row.last_scan) row.last_scan = line.last_scan;
    rows.set(line.agent_id, row);
  }
  return {
    agents: [...rows.values()],
    refused: asArray(refused).map(({ id, agent_id, agent_name, result, code, holder, created_date }) => ({
      id,
      agent_id,
      agent_name,
      result,
      code,
      holder: holder || "",
      created_date,
    })),
  };
}
