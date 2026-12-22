import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { loadPricing } from "@/lib/plans";

const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const PROVIDERS = ["wave", "orange_money", "paytech", "paydunya", "saspay"];

const maskSecret = (value) => {
  const raw = String(value || "");
  if (!raw) return "";
  return `••••••••${raw.slice(-4)}`;
};

const publicProvider = (record) => ({
  provider: record.provider,
  enabled: record.enabled === true,
  mode: record.mode === "live" ? "live" : "test",
  public_key: record.public_key || "",
  secret_key_masked: maskSecret(record.secret_key),
  merchant_id: record.merchant_id || "",
  api_url: record.api_url || "",
  note: record.note || "",
  updated_date: record.updated_date || "",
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
    const now = Date.now();
    await b.entities.PlanActivation.update(
      request.id,
      data.accept
        ? {
            status: "active",
            activated_at: new Date(now).toISOString(),
            expires_at: request.plan === "pro" ? new Date(now + 30 * 86400000).toISOString() : "",
          }
        : { status: "refusee" },
    );
    return { ok: true };
  });

export const savePaymentProvider = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      provider: z.enum(PROVIDERS),
      enabled: z.boolean(),
      mode: z.enum(["test", "live"]),
      public_key: z.string().max(400),
      secret_key: z.string().max(400),
      merchant_id: z.string().max(200),
      api_url: z.string().max(400),
      note: z.string().max(400),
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

    // Une clé laissée vide (ou renvoyée masquée) conserve la valeur déjà enregistrée.
    const submitted = data.secret_key.trim();
    const secretKey =
      !submitted || submitted.includes("•") ? existing?.secret_key || "" : submitted;

    const payload = {
      provider: data.provider,
      enabled: data.enabled,
      mode: data.mode,
      public_key: data.public_key.trim(),
      secret_key: secretKey,
      merchant_id: data.merchant_id.trim(),
      api_url: data.api_url.trim(),
      note: data.note.trim(),
    };

    if (existing) await b.entities.PaymentProvider.update(existing.id, payload);
    else await b.entities.PaymentProvider.create(payload);

    return { ok: true, secret_key_masked: maskSecret(secretKey) };
  });