import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { activePlan, loadPricing, planRates } from "@/lib/plans";

const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const round = (value) => Math.round(Number(value) || 0);

// Solde net de l'organisateur : uniquement l'argent réellement encaissé par Xewlé.
// Ce qui arrive directement sur le numéro Wave ou Orange Money de l'organisateur est déjà chez lui.
// Recettes brutes (cadeaux reçus + ventes de tickets)
// moins la commission Xewlé de la formule de chaque événement, moins les retraits.
// L'acheteur et le donateur paient toujours le montant affiché, sans frais ajoutés.
async function computeFinances(b, userId, pricing) {
  const events = asArray(await b.entities.Event.filter({ created_by_id: userId }, { limit: 200 }));
  const ids = events.map((event) => event.id);

  const [gifts, tickets, withdrawals, activations] = await Promise.all([
    ids.length
      ? b.entities.Gift.aggregate({
          query: { event_id: { $in: ids }, status: "recu", collected_by: "plateforme" },
          groupBy: "event_id",
          sum: ["amount"],
        })
      : null,
    ids.length
      ? b.entities.Ticket.aggregate({
          query: {
            event_id: { $in: ids },
            status: { $in: ["valide", "utilise"] },
            collected_by: "plateforme",
          },
          groupBy: "event_id",
          sum: ["price"],
        })
      : null,
    b.entities.Withdrawal.filter({ host_id: userId }, { sort: "-created_date", limit: 500 }),
    b.entities.PlanActivation.filter({ host_id: userId }, { limit: 100 }),
  ]);

  const giftRows = {};
  (gifts?.rows ?? []).forEach((row) => {
    giftRows[row.event_id] = round(row.sum_amount);
  });
  const ticketRows = {};
  (tickets?.rows ?? []).forEach((row) => {
    ticketRows[row.event_id] = round(row.sum_price);
  });

  let giftTotal = 0;
  let ticketTotal = 0;
  let giftFee = 0;
  let ticketFee = 0;
  const plansUsed = new Set();

  events.forEach((event) => {
    const giftAmount = giftRows[event.id] ?? 0;
    const ticketAmount = ticketRows[event.id] ?? 0;
    if (!giftAmount && !ticketAmount) return;
    const plan = activePlan(asArray(activations), event.id);
    const rates = planRates(pricing, plan);
    plansUsed.add(plan);
    giftTotal += giftAmount;
    ticketTotal += ticketAmount;
    giftFee += (giftAmount * rates.gifts) / 100;
    ticketFee += (ticketAmount * rates.tickets) / 100;
  });

  const requests = asArray(withdrawals);
  const withdrawn = requests
    .filter((request) => request.status !== "refuse")
    .reduce((total, request) => total + (Number(request.amount) || 0), 0);
  const gross = giftTotal + ticketTotal;
  const commission = round(giftFee + ticketFee);
  const net = Math.max(0, gross - commission);
  const usedPlans = [...plansUsed];

  return {
    giftTotal,
    ticketTotal,
    gross,
    commission,
    giftCommission: round(giftFee),
    ticketCommission: round(ticketFee),
    net,
    withdrawn,
    available: Math.max(0, net - withdrawn),
    ratesLabel:
      usedPlans.length === 1
        ? (() => {
            const rates = planRates(pricing, usedPlans[0]);
            return `${rates.tickets} % tickets · ${rates.gifts} % cadeaux`;
          })()
        : "barème selon la formule de chaque événement",
    withdrawals: requests.slice(0, 20),
  };
}

export const getMyFinances = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const pricing = await loadPricing(context.getDb().asServiceRole);
    return computeFinances(context.getDb(), context.user.id, pricing);
  });

export const requestWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      amount: z.number().min(500).max(50000000),
      method: z.enum(["wave", "orange_money"]),
      phone: z.string().min(6).max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = context.getDb();
    const pricing = await loadPricing(b.asServiceRole);
    const finances = await computeFinances(b, context.user.id, pricing);

    if (data.amount > finances.available) {
      throw Object.assign(new Error("Montant supérieur au solde disponible"), { status: 400 });
    }

    if (finances.withdrawals.some((request) => request.status === "en_attente")) {
      throw Object.assign(new Error("Une demande est déjà en cours de traitement."), { status: 409 });
    }

    const reference = `RT-${Date.now().toString(36).slice(-5).toUpperCase()}`;
    await b.asServiceRole.entities.Withdrawal.create({
      host_id: context.user.id,
      amount: Math.round(data.amount),
      method: data.method,
      phone: data.phone.trim(),
      status: "en_attente",
      reference,
    });

    return { ok: true, reference };
  });