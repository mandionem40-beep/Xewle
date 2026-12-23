const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const round = (value) => Math.round(Number(value) || 0);

// Solde de l'organisateur : l'argent encaissé par Xéwlé pour lui, moins la commission figée à la
// confirmation de chaque paiement, moins ses retraits. L'argent remis en main propre n'y figure pas.
export async function computeFinances(b, userId) {
  const mine = { host_id: userId, collected_by: "plateforme" };
  const [gifts, tickets, waitingGifts, waitingTickets, withdrawals, retired] = await Promise.all([
    b.entities.Gift.aggregate({ query: { ...mine, status: "recu" }, sum: ["amount", "fee"] }),
    b.entities.Ticket.aggregate({ query: { ...mine, status: { $in: ["valide", "utilise"] } }, sum: ["price", "fee"] }),
    b.entities.Gift.aggregate({ query: { ...mine, status: "en_attente" }, sum: ["amount"] }),
    b.entities.Ticket.aggregate({ query: { ...mine, status: "en_attente" }, sum: ["price"] }),
    b.entities.Withdrawal.filter({ host_id: userId }, { sort: "-created_date", limit: 20 }),
    b.entities.Withdrawal.aggregate({ query: { host_id: userId, status: { $in: ["en_attente", "traite"] } }, sum: ["amount"] }),
  ]);

  const total = (result, field) => round(result?.rows?.[0]?.[`sum_${field}`]);
  const giftTotal = total(gifts, "amount");
  const ticketTotal = total(tickets, "price");
  const commission = total(gifts, "fee") + total(tickets, "fee");
  const gross = giftTotal + ticketTotal;
  const net = gross - commission;
  const withdrawn = total(retired, "amount");

  return {
    giftTotal,
    ticketTotal,
    gross,
    commission,
    net,
    withdrawn,
    pending: total(waitingGifts, "amount") + total(waitingTickets, "price"),
    // Négatif si les retraits dépassent l'argent encaissé : aucun versement ne doit alors partir.
    balance: net - withdrawn,
    available: Math.max(0, net - withdrawn),
    withdrawals: asArray(withdrawals),
  };
}
