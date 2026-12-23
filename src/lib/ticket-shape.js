// Ce qu'un visiteur ou un agent peut voir d'un événement et d'un billet.
export const eventSummary = (event) => ({
  slug: event.slug,
  names: event.names,
  event_date: event.event_date,
  venue_name: event.venue_name || "",
  venue_address: event.venue_address || "",
});

export const publicTicket = (ticket) => ({
  code: ticket.code,
  status: ticket.status,
  used_at: ticket.used_at || "",
  type_name: ticket.ticket_type_name,
  price: Number(ticket.price) || 0,
  currency: ticket.currency || "FCFA",
  first_name: ticket.buyer_first_name,
  last_name: ticket.buyer_last_name || "",
  reference: ticket.reference || "",
  method: ticket.method || "wave",
});

export function eventHasEnded(eventDate) {
  const [datePart] = String(eventDate || "").split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return false;
  // Une soirée continue après minuit : les billets restent valables jusqu'au lendemain midi.
  return Date.UTC(year, month - 1, day, 23, 59) + 12 * 3600 * 1000 < Date.now();
}
