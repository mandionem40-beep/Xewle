import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-middleware";
import { planValues } from "@/lib/checkout.server";
import { EXAMPLES } from "@/lib/examples";
import { forget } from "@/lib/memo";
import { activeGateway } from "@/lib/gateway.server";
import { regionOf } from "@/lib/senegal";

// Pilotage de la plateforme : chaque fonction est réservée au super administrateur.
const refuse = (message, status) => Object.assign(new Error(message), { status });
const service = (context) => context.getDb().asServiceRole;
const slugs = EXAMPLES.map((item) => item.slug);
const id = z.string().min(1).max(120);
const search = z.string().trim().max(80);
const offset = z.number().int().min(0).max(100000);
export const PAGE_SIZE = 25;

const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);
const METRICS = ["signups", "events", "visits", "tickets", "money_in", "money_out", "earned"];

export const getReport = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(z.object({ days: z.union([z.literal(7), z.literal(30), z.literal(90), z.literal(365)]) }))
  .handler(async ({ data, context }) => {
    const { series: all, places, regions, ...report } = await service(context).rpc("admin_report", {
      p_days: data.days,
      p_examples: slugs,
    });
    const series = all.slice(data.days);
    const before = all.slice(0, data.days);

    const map = {};
    const region = (code) => (map[code] ??= { code, visits: 0, events: 0, fresh: 0, sales: 0, tickets: 0, hosts: new Set() });
    let abroad = 0;
    let unknown = 0;
    const countries = {};
    for (const { country, region: code, n } of regions ?? []) {
      if (country === "SN" && code) region(code).visits += n;
      else if (country && country !== "SN") {
        abroad += n;
        countries[country] = (countries[country] ?? 0) + n;
      } else unknown += n;
    }
    let elsewhere = 0;
    for (const place of places ?? []) {
      const code = regionOf({ ...place, lat: Number(place.lat), lng: Number(place.lng) });
      if (!code) {
        elsewhere += 1;
        continue;
      }
      const row = region(code);
      row.events += 1;
      row.fresh += place.fresh ? 1 : 0;
      row.sales += Number(place.sales) || 0;
      row.tickets += place.tickets;
      if (place.host) row.hosts.add(place.host);
    }

    return {
      ...report,
      series,
      previous: Object.fromEntries(METRICS.map((name) => [name, sum(before, name)])),
      period: Object.fromEntries(METRICS.map((name) => [name, sum(series, name)])),
      map: {
        regions: Object.values(map).map((row) => ({ ...row, hosts: row.hosts.size })),
        abroad,
        unknown,
        elsewhere,
        countries: Object.entries(countries).map(([code, n]) => ({ code, n })).sort((a, z) => z.n - a.n).slice(0, 6),
      },
    };
  });

// Pastilles du menu : ce qui attend une décision.
export const getBadges = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const b = service(context);
    const [withdrawals, refunds, gateway] = await Promise.all([
      b.entities.Withdrawal.count({ status: "en_attente" }),
      b.entities.Checkout.count({ status: "doublon" }),
      activeGateway(b),
    ]);
    return { withdrawals, refunds, live: gateway?.mode === "live" };
  });

export const getUsers = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      search,
      plan: z.enum(["", "decouverte", "pack", "pro", "suspendu"]),
      sort: z.enum(["recents", "ventes", "gains", "evenements", "activite"]),
      offset,
    }),
  )
  .handler(({ data, context }) =>
    service(context).rpc("admin_users", {
      p_search: data.search,
      p_plan: data.plan,
      p_sort: data.sort,
      p_limit: PAGE_SIZE,
      p_offset: data.offset,
    }),
  );

export const getEvents = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      search,
      kind: z.enum(["", "faire_part", "billetterie", "soutien", "suspendu"]),
      sort: z.enum(["recents", "gains", "ventes", "visites", "billets"]),
      offset,
    }),
  )
  .handler(({ data, context }) =>
    service(context).rpc("admin_events", {
      p_search: data.search,
      p_kind: data.kind,
      p_sort: data.sort,
      p_examples: slugs,
      p_limit: PAGE_SIZE,
      p_offset: data.offset,
    }),
  );

export const ACTIVITY_TYPES = ["", "inscription", "evenement", "paiement", "sortie", "demande", "reponse", "entree"];

export const getActivity = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(z.object({ type: z.enum(ACTIVITY_TYPES), before: z.string().max(40).optional(), limit: z.number().int().min(1).max(60) }))
  .handler(({ data, context }) =>
    service(context).rpc("admin_activity", {
      p_type: data.type,
      p_before: data.before || new Date(Date.now() + 60_000).toISOString(),
      p_examples: slugs,
      p_limit: data.limit,
    }),
  );

export const getLedger = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(z.object({ days: z.number().int().min(1).max(365) }))
  .handler(({ data, context }) => service(context).rpc("admin_ledger", { p_days: data.days }));

export const setUserSuspended = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id, suspended: z.boolean() }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const user = await b.entities.User.get(data.id);
    if (user.role === "admin") throw refuse("Un administrateur ne peut pas être suspendu", 409);
    await b.entities.User.update(user.id, { suspended: data.suspended });
    // Ses pages suivent : une collecte suspecte doit s'arrêter tout de suite.
    await b.entities.Event.updateMany({ created_by_id: user.id }, { $set: { suspended: data.suspended } });
    return { ok: true };
  });

export const setEventSuspended = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id, suspended: z.boolean() }))
  .handler(async ({ data, context }) => {
    const event = await service(context).entities.Event.update(data.id, { suspended: data.suspended });
    forget(`event:${event.slug}`);
    return { ok: true };
  });

// Pro offert pour 30 jours, ou retiré. Rien n'est compté comme une vente.
export const setUserPro = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id, active: z.boolean() }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    if (data.active) {
      await b.entities.PlanActivation.create({ host_id: data.id, plan: "pro", price: 0, reference: "OFFERT", ...planValues("pro") });
    } else {
      await b.entities.PlanActivation.updateMany(
        { host_id: data.id, plan: "pro", status: "active" },
        { $set: { expires_at: new Date().toISOString() } },
      );
    }
    return { ok: true };
  });

export const markRefunded = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id }))
  .handler(async ({ data, context }) => {
    const { updated } = await service(context).entities.Checkout.updateMany(
      { id: data.id, status: "doublon" },
      { $set: { status: "rembourse", refunded_at: new Date().toISOString() } },
    );
    if (updated !== 1) throw refuse("Ce paiement est déjà remboursé", 409);
    return { ok: true };
  });
