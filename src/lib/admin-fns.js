import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { planValues } from "@/lib/checkout.server";
import { forget } from "@/lib/memo";
import { PAYMENT_PROVIDERS } from "@/lib/payment-providers";
import { loadPricing } from "@/lib/plans";

const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);

const maskSecret = (value) => {
  const raw = String(value || "");
  if (!raw) return "";
  return `••••••••${raw.slice(-4)}`;
};

const KEYS = ["master_key", "secret_key", "api_token"];

const publicProvider = (record) => ({
  provider: record.provider,
  enabled: record.enabled === true,
  mode: record.mode === "live" ? "live" : "test",
  keys: Object.fromEntries(KEYS.map((name) => [name, maskSecret(record[name])])),
});

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") return { allowed: false };

    const b = context.getDb().asServiceRole;
    const [organizers, events, tickets, pending, providers, giftTotals, ticketTotals, planQueue] =
      await Promise.all([
        b.entities.Event.list({ distinct: "created_by_id" }),
        b.entities.Event.count({}),
        b.entities.Ticket.count({ status: { $in: ["valide", "utilise"] } }),
        b.entities.Withdrawal.aggregate({
          query: { status: "en_attente" },
          sum: ["amount"],
        }),
        b.entities.PaymentProvider.list("-updated_date", 50),
        b.entities.Gift.aggregate({ query: { status: "recu" }, sum: ["amount"] }),
        b.entities.Ticket.aggregate({
          query: { status: { $in: ["valide", "utilise"] } },
          sum: ["price"],
        }),
        b.entities.PlanActivation.filter({ status: "en_attente" }, { sort: "created_date", limit: 50 }),
      ]);

    const pricing = await loadPricing(b);

    const requests = asArray(planQueue);
    const lookup = async (entity, ids) => {
      const found = await Promise.all(
        [...new Set(ids.filter(Boolean))].map((id) => b.entities[entity].get(id).catch(() => null)),
      );
      return Object.fromEntries(found.filter(Boolean).map((item) => [item.id, item]));
    };
    const [hosts, requestedEvents] = await Promise.all([
      lookup("User", requests.map((item) => item.host_id)),
      lookup("Event", requests.map((item) => item.event_id)),
    ]);

    return {
      allowed: true,
      pricing,
      planRequests: requests.map((item) => ({
        id: item.id,
        plan: item.plan,
        price: Number(item.price) || 0,
        reference: item.reference || "",
        organizer: hosts[item.host_id]?.email || "Organisateur inconnu",
        event: requestedEvents[item.event_id]?.names || "",
      })),
      overview: {
        organizers: asArray(organizers).length,
        events: Number(events) || 0,
        tickets: Number(tickets) || 0,
        pendingWithdrawals: pending?.rows?.[0]?.count ?? 0,
        pendingAmount: pending?.rows?.[0]?.sum_amount ?? 0,
        gifts: giftTotals?.rows?.[0]?.sum_amount ?? 0,
        revenue: ticketTotals?.rows?.[0]?.sum_price ?? 0,
      },
      providers: asArray(providers).map(publicProvider),
    };
  });

export const decidePlan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), accept: z.boolean() }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Accès réservé"), { status: 403 });
    }
    const b = context.getDb().asServiceRole;
    const request = await b.entities.PlanActivation.get(data.id);
    if (request.status !== "en_attente") {
      throw Object.assign(new Error("Demande déjà traitée"), { status: 409 });
    }
    await b.entities.PlanActivation.update(
      request.id,
      data.accept ? planValues(request.plan) : { status: "refusee" },
    );
    return { ok: true };
  });

const key = z.string().trim().max(400);

export const savePaymentProvider = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      provider: z.enum(PAYMENT_PROVIDERS.map((provider) => provider.id)),
      enabled: z.boolean(),
      mode: z.enum(["test", "live"]),
      master_key: key,
      secret_key: key,
      api_token: key,
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Accès réservé"), { status: 403 });
    }

    const b = context.getDb().asServiceRole;
    const existing = asArray(
      await b.entities.PaymentProvider.filter({ provider: data.provider }, { limit: 1 }),
    )[0];

    // Une clé laissée vide conserve la valeur déjà enregistrée.
    const payload = { provider: data.provider, enabled: data.enabled, mode: data.mode };
    for (const name of KEYS) payload[name] = data[name] || existing?.[name] || "";
    const { fields } = PAYMENT_PROVIDERS.find((provider) => provider.id === data.provider);
    const missing = fields.filter(({ name }) => !payload[name]).map(({ label }) => label);
    if (data.enabled && missing.length) {
      throw Object.assign(new Error(`Il manque : ${missing.join(", ")}`), { status: 400 });
    }

    if (existing) await b.entities.PaymentProvider.update(existing.id, payload);
    else await b.entities.PaymentProvider.create(payload);
    // Un seul agrégateur reçoit l'argent.
    if (data.enabled) {
      await b.entities.PaymentProvider.updateMany({ provider: { $ne: data.provider } }, { $set: { enabled: false } });
    }
    forget("gateway");
    return { ok: true };
  });
