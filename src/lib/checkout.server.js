import { randomUUID } from "node:crypto";
import { getRequest } from "@tanstack/react-start/server";
import { activeGateway, gatewayFor, openPaymentPage, readPayment } from "@/lib/gateway.server";
import { forget, remember } from "@/lib/memo";
import { activePlan, loadPricing, planRates } from "@/lib/plans";

const refuse = (message, status) => Object.assign(new Error(message), { status });
const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);

export const CLOSED = "Le paiement en ligne n'est pas encore ouvert";

// Une page publique ne propose le paiement en ligne que si l'agrégateur est réglé en production.
export const onlinePaymentOpen = (b) =>
  remember("gateway", 30_000, async () => (await activeGateway(b))?.mode === "live");

function siteOrigin() {
  const { url, headers } = getRequest();
  const { host, protocol } = new URL(url);
  return `${headers.get("x-forwarded-proto")?.split(",")[0] || protocol.slice(0, -1)}://${headers.get("x-forwarded-host") || host}`;
}

export async function startCheckout(b, { kind, targetId = "", amount, label }) {
  const gateway = await activeGateway(b);
  if (!gateway || (kind !== "Test" && gateway.mode !== "live")) throw refuse(CLOSED, 503);

  if (targetId) {
    const known = asArray(
      await b.entities.Checkout.filter({ kind, target_id: targetId, status: "ouvert" }, { sort: "-created_date", limit: 1 }),
    )[0];
    if (known) {
      const status = await refreshCheckout(b, known);
      if (status === "paye" || status === "doublon") return `/paiement/${known.id}`;
      // PayDunya sait dire si la page est encore valable : on la reprend plutôt que d'en ouvrir une seconde.
      if (status === "ouvert" && known.provider === "paydunya" && gateway.provider === "paydunya") return known.url;
    }
  }

  const id = randomUUID().replaceAll("-", "");
  const siteUrl = siteOrigin();
  const page = await openPaymentPage(gateway, {
    id,
    amount,
    label,
    siteUrl,
    returnUrl: `${siteUrl}/paiement/${id}`,
    notifyUrl: `${siteUrl}/api/paiement?id=${id}`,
  });
  await b.entities.Checkout.create({
    id,
    kind,
    target_id: targetId,
    provider: gateway.provider,
    mode: gateway.mode,
    label,
    amount,
    ...page,
  });
  return page.url;
}

export const planValues = (plan, now = Date.now()) => ({
  status: "active",
  activated_at: new Date(now).toISOString(),
  expires_at: plan === "pro" ? new Date(now + 30 * 86400000).toISOString() : "",
});

// Livre ce qui a été payé. Renvoie faux si l'achat était déjà réglé autrement.
async function deliver(b, { kind, target_id: id }) {
  const record = await b.entities[kind].get(id).catch(() => null);
  if (!record) return false;
  if (kind === "PlanActivation") {
    const done = await b.entities.PlanActivation.updateMany(
      { id, status: { $in: ["en_attente", "refusee"] } },
      { $set: planValues(record.plan) },
    );
    return done.updated === 1;
  }
  const isTicket = kind === "Ticket";
  const [pricing, activations, event] = await Promise.all([
    loadPricing(b),
    b.entities.PlanActivation.filter({ host_id: record.host_id }, { limit: 100 }),
    b.entities.Event.get(record.event_id).catch(() => null),
  ]);
  const rates = planRates(pricing, activePlan(asArray(activations), record.event_id));
  const amount = Number(isTicket ? record.price : record.amount) || 0;
  const done = await b.entities[kind].updateMany(
    { id, collected_by: "plateforme", status: { $in: ["en_attente", "annule"] } },
    {
      $set: {
        status: isTicket ? "valide" : "recu",
        // La commission est figée ici : un changement de barème ne touche jamais le passé.
        fee: Math.round((amount * (isTicket ? rates.tickets : rates.gifts)) / 100),
      },
    },
  );
  if (event) forget(`event:${event.slug}`);
  return done.updated === 1;
}

// La notification et le retour de l'acheteur arrivent souvent ensemble : chaque étape supporte d'être rejouée.
export async function closeCheckout(b, checkout, status) {
  if (status === "ouvert" || checkout.status === "paye" || checkout.status === "doublon") return checkout.status;
  if (status === "echoue") {
    await b.entities.Checkout.updateMany({ id: checkout.id, status: "ouvert" }, { $set: { status } });
    return status;
  }
  let final = "paye";
  if (checkout.kind !== "Test" && !(await deliver(b, checkout))) {
    // Déjà livré : soit par cette même page de paiement, soit par un autre règlement.
    const [target, others] = await Promise.all([
      b.entities[checkout.kind].get(checkout.target_id).catch(() => null),
      b.entities.Checkout.count({ target_id: checkout.target_id, status: "paye", id: { $ne: checkout.id } }),
    ]);
    if (!target || others > 0 || target.collected_by === "organisateur") final = "doublon";
  }
  await b.entities.Checkout.updateMany(
    { id: checkout.id, status: { $in: ["ouvert", "echoue"] } },
    { $set: { status: final, paid_at: new Date().toISOString() } },
  );
  return final;
}

export async function refreshCheckout(b, checkout) {
  if (checkout.status !== "ouvert") return checkout.status;
  try {
    const gateway = await gatewayFor(b, checkout.provider);
    if (!gateway) return "ouvert";
    return await closeCheckout(b, checkout, await readPayment(gateway, checkout));
  } catch (error) {
    console.error("Paiement non vérifié", checkout.id, error?.message);
    return "ouvert";
  }
}

export async function refreshTarget(b, kind, targetId) {
  const open = asArray(
    await b.entities.Checkout.filter({ kind, target_id: targetId, status: "ouvert" }, { sort: "-created_date", limit: 3 }),
  );
  const results = await Promise.all(open.map((checkout) => refreshCheckout(b, checkout)));
  return results.includes("paye");
}
