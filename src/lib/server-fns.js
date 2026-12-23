import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { normalizeTicketCode, SEAT_HOLD_MS } from "@/lib/event-utils";
import { isExampleSlug } from "@/lib/examples";
import { CLOSED, onlinePaymentOpen, refreshTarget, startCheckout } from "@/lib/checkout.server";
import { forget, remember } from "@/lib/memo";
import { activePlan, loadPricing, planPrice } from "@/lib/plans";

const asArray = (result) => (Array.isArray(result) ? result : result?.items ?? []);
const client = (context) => context.getDb();
const service = (context) => context.getDb().asServiceRole;

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

async function uniqueSlug(b, base) {
  const root = slugify(base) || "evenement";
  let slug = root;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const existing = await b.entities.Event.filter({ slug }, { limit: 1 });
    if (!asArray(existing).length) return slug;
    slug = `${root}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

const programItem = z.object({
  time: z.string().max(40),
  title: z.string().max(160),
  details: z.string().max(400),
});

const ticketTypeField = z.object({
  id: z.string().min(1).max(60),
  name: z.string().min(1).max(80),
  price: z.number().min(0).max(100000000),
  quantity: z.number().int().min(0).max(200000),
  description: z.string().max(200),
  early_price: z.number().min(0).max(100000000),
  early_until: z.string().max(40),
});

const eventFields = z.object({
  kind: z.enum(["faire_part", "billetterie", "soutien"]),
  event_type: z.enum([
    "mariage",
    "bapteme",
    "anniversaire",
    "ceremonie",
    "concert",
    "match",
    "kermesse",
    "soiree",
    "association",
    "coaching",
    "entrepreneuriat",
    "ndogou",
    "conference",
    "journee_culturelle",
    "projet_ecole",
    "action_association",
    "autre",
  ]),
  title: z.string().min(1).max(140),
  names: z.string().min(1).max(140),
  tagline: z.string().max(200),
  story: z.string().max(6000),
  cover_image: z.string().max(1200),
  event_date: z.string().min(4).max(40),
  venue_name: z.string().max(200),
  venue_address: z.string().max(400),
  map_link: z.string().max(600),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  program: z.array(programItem).max(40),
  gallery: z.array(z.string().max(1200)).max(16),
  sponsors: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        logo: z.string().max(1200).optional(),
        url: z.string().max(400).optional(),
      }),
    )
    .max(12),
  dress_code: z.string().max(160),
  rsvp_deadline: z.string().max(40),
  gifts_enabled: z.boolean(),
  fund_enabled: z.boolean(),
  countdown_enabled: z.boolean(),
  published: z.boolean(),
  theme: z.enum(["elegant", "doux", "garcon", "fille", "festif", "concert", "ecole", "sport", "soiree", "pro", "solidaire", "ramadan"]),
  plan: z.enum(["decouverte", "pack", "pro"]),
  promo_codes: z
    .array(
      z.object({
        code: z.string().min(2).max(30),
        percent: z.number().min(0).max(90),
        active: z.boolean(),
      }),
    )
    .max(20),
  ticket_types: z.array(ticketTypeField).max(12),
  palette: z
    .object({
      primary: z.string().max(9),
      accent: z.string().max(9),
      surface: z.string().max(9),
      label: z.string().max(60).optional(),
    })
    .nullable(),
  fund_goal: z.number().min(0).max(100000000),
  fund_goal_label: z.string().max(120),
  accommodation: z.string().max(800),
  parking: z.string().max(400),
  gift_notes: z.string().max(600),
  organizer_name: z.string().max(120),
  needs: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        label: z.string().min(1).max(60),
        quantity: z.number().int().min(1).max(100000),
        unit: z.string().max(30),
      }),
    )
    .max(20),
  staff_emails: z.array(z.string().trim().toLowerCase().email()).max(20),
});

function earlyBirdActive(until) {
  if (!until) return false;
  const [datePart] = String(until).split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return false;
  return Date.UTC(year, month - 1, day, 23, 59) >= Date.now();
}

// Seules les adresses web sont acceptées ; « exemple.com » devient « https://exemple.com ».
function webLink(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const link = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  return /^https?:\/\//i.test(link) ? link : "";
}

const publicEvent = (event) => ({
  slug: event.slug,
  kind: event.kind || "faire_part",
  event_type: event.event_type,
  title: event.title,
  names: event.names,
  tagline: event.tagline,
  story: event.story,
  cover_image: event.cover_image,
  event_date: event.event_date,
  venue_name: event.venue_name,
  venue_address: event.venue_address,
  map_link: event.map_link || "",
  latitude: event.latitude,
  longitude: event.longitude,
  program: event.program ?? [],
  gallery: event.gallery ?? [],
  sponsors: (event.sponsors ?? [])
    .filter((sponsor) => String(sponsor.name || "").trim())
    .map((sponsor) => ({
      name: String(sponsor.name).trim().slice(0, 80),
      logo: sponsor.logo || "",
      url: webLink(sponsor.url),
    })),
  dress_code: event.dress_code,
  rsvp_deadline: event.rsvp_deadline,
  gifts_enabled: event.gifts_enabled !== false,
  fund_enabled: event.fund_enabled !== false,
  countdown_enabled: event.countdown_enabled !== false,
  theme: event.theme || "elegant",
  plan: event.plan || "decouverte",
  palette: event.palette ?? null,
  promo_codes: (event.promo_codes ?? [])
    .filter((item) => item.active !== false && String(item.code || "").trim())
    .map((item) => ({
      code: String(item.code).trim().toUpperCase(),
      percent: Math.min(90, Math.max(0, Number(item.percent) || 0)),
    })),
  ticket_types: (event.ticket_types ?? []).map((type) => {
    const price = Number(type.price) || 0;
    const earlyPrice = Number(type.early_price) || 0;
    const earlyActive = earlyPrice > 0 && earlyBirdActive(type.early_until);
    return {
      id: type.id,
      name: type.name,
      price,
      quantity: Number(type.quantity) || 0,
      description: type.description || "",
      early_price: earlyPrice,
      early_until: type.early_until || "",
      early_active: earlyActive,
      current_price: earlyActive ? earlyPrice : price,
    };
  }),
  fund_goal: Number(event.fund_goal) || 0,
  fund_goal_label: event.fund_goal_label || "",
  accommodation: event.accommodation || "",
  parking: event.parking || "",
  gift_notes: event.gift_notes || "",
  organizer_name: event.organizer_name || "",
});

// Billets réglés : seuls ceux-là comptent dans les ventes.
const PAID = ["valide", "utilise"];

// Payé, ou page de paiement ouverte dans la journée : l'argent peut encore arriver.
const moneyAtStake = (settled) => [
  { status: { $in: settled } },
  { status: "en_attente", created_date: { $gt: new Date(Date.now() - 86400000).toISOString() } },
];

// Une réservation en ligne non réglée garde la place 2 h, puis la libère.
const holdsSeat = (eventId) => ({
  event_id: eventId,
  $or: [
    { status: { $in: PAID } },
    { status: "en_attente", method: "especes" },
    { status: "en_attente", created_date: { $gt: new Date(Date.now() - SEAT_HOLD_MS).toISOString() } },
  ],
});

const refuse = (message, status) => Object.assign(new Error(message), { status });

// Sans page de paiement, l'achat est annulé : il ne doit pas bloquer une place.
async function openOrCancel(b, kind, record, { amount, label }) {
  try {
    return await startCheckout(b, { kind, targetId: record.id, amount, label: label.slice(0, 120) });
  } catch (error) {
    console.error("Page de paiement non ouverte", error?.message);
    await b.entities[kind].updateMany({ id: record.id, status: "en_attente" }, { $set: { status: "annule" } });
    throw refuse("Le paiement en ligne est momentanément indisponible. Réessayez dans un instant.", 503);
  }
}

// Les billets et les cadeaux ne se modifient que d'ici, après avoir vérifié à qui ils appartiennent.
async function ownedRecord(context, entity, id) {
  const record = await service(context).entities[entity].get(id);
  if (record?.host_id !== context.user.id && context.user.role !== "admin") {
    throw refuse("Accès réservé à l'organisateur", 403);
  }
  return record;
}

const planRequests = async (b, hostId) =>
  asArray(await b.entities.PlanActivation.filter({ host_id: hostId }, { sort: "-created_date", limit: 100 }));

// Choisir Pack ou Pro crée une demande : la formule ne s'active qu'une fois le paiement confirmé.
async function requestPlan(context, eventId, plan) {
  if (plan === "decouverte") return;
  const b = service(context);
  const requests = await planRequests(b, context.user.id);
  const current = activePlan(requests, eventId);
  if (current === "pro" || current === plan) return;
  const waiting = requests.some(
    (item) => item.status === "en_attente" && item.plan === plan && (plan === "pro" || item.event_id === eventId),
  );
  if (waiting) return;
  await b.entities.PlanActivation.create({
    host_id: context.user.id,
    event_id: eventId,
    plan,
    price: planPrice(await loadPricing(b), plan),
    status: "en_attente",
    reference: `PL-${randomTicketCode().slice(3, 12)}`,
  });
}

async function findEventBySlug(b, slug) {
  const result = await b.entities.Event.filter({ slug }, { limit: 1 });
  return asArray(result)[0] ?? null;
}

export const listMyEvents = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const b = client(context);
    const events = asArray(
      await b.entities.Event.filter(
        { created_by_id: context.user.id },
        { sort: "-created_date", limit: 100 },
      ),
    );
    if (!events.length) return { events: [], presentList: [] };

    const ids = events.map((event) => event.id);
    const [answers, gifts, visits, tickets, presentRsvps] = await Promise.all([
      b.entities.Rsvp.aggregate({
        query: { event_id: { $in: ids } },
        groupBy: ["event_id", "status"],
        sum: ["guests"],
      }),
      b.entities.Gift.aggregate({
        query: { event_id: { $in: ids }, status: "recu" },
        groupBy: "event_id",
        sum: ["amount"],
      }),
      b.entities.Visit.aggregate({
        query: { event_id: { $in: ids } },
        groupBy: "event_id",
      }),
      b.entities.Ticket.aggregate({
        query: { event_id: { $in: ids }, status: { $in: PAID } },
        groupBy: "event_id",
        sum: ["price"],
      }),
      b.entities.Rsvp.filter(
        { event_id: { $in: ids }, status: "present" },
        { sort: "-created_date", limit: 100 },
      ),
    ]);

    const withStatus = (status) => ({
      rows: (answers?.rows ?? []).filter((row) => row.status === status),
    });
    const index = (aggregation) => {
      const map = {};
      (aggregation?.rows ?? []).forEach((row) => {
        map[row.event_id] = row;
      });
      return map;
    };
    const presents = index(withStatus("present"));
    const absents = index(withStatus("absent"));
    const pendings = index(withStatus("en_attente"));
    const giftRows = index(gifts);
    const visitRows = index(visits);
    const ticketRows = index(tickets);

    return {
      events: events.map((event) => ({
        ...event,
        stats: {
          visits: visitRows[event.id]?.count ?? 0,
          present: presents[event.id]?.count ?? 0,
          absent: absents[event.id]?.count ?? 0,
          pending: pendings[event.id]?.count ?? 0,
          guests: presents[event.id]?.sum_guests ?? 0,
          gifts: giftRows[event.id]?.sum_amount ?? 0,
          tickets: ticketRows[event.id]?.count ?? 0,
          revenue: ticketRows[event.id]?.sum_price ?? 0,
        },
      })),
      presentList: asArray(presentRsvps).map((rsvp) => ({
        id: rsvp.id,
        first_name: rsvp.first_name,
        last_name: rsvp.last_name || "",
        guests: Number(rsvp.guests) || 1,
        phone: rsvp.phone || "",
        event_id: rsvp.event_id,
        created_date: rsvp.created_date || "",
      })),
    };
  });

export const getMyEvent = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    try {
      return await client(context).entities.Event.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

export const getEventDashboard = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const b = client(context);
    let event;
    try {
      event = await b.entities.Event.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }

    const [rsvps, gifts, messages, tickets, visitTrend, activations, pledges] = await Promise.all([
      b.entities.Rsvp.filter({ event_id: event.id }, { sort: "-created_date", limit: 500 }),
      b.entities.Gift.filter({ event_id: event.id }, { sort: "-created_date", limit: 500 }),
      b.entities.GuestMessage.filter(
        { event_id: event.id },
        { sort: "-created_date", limit: 100 },
      ),
      b.entities.Ticket.filter({ event_id: event.id }, { sort: "-created_date", limit: 500 }),
      b.entities.Visit.aggregate({
        query: { event_id: event.id },
        dateBucket: { field: "created_date", unit: "day" },
      }),
      planRequests(b, event.created_by_id),
      event.kind === "soutien"
        ? b.entities.Pledge.filter({ event_id: event.id }, { sort: "-created_date", limit: 300 })
        : [],
    ]);

    const rsvpList = asArray(rsvps);
    const giftList = asArray(gifts);
    const allTickets = asArray(tickets);
    const ticketList = allTickets.filter((ticket) => PAID.includes(ticket.status));
    const waitingTickets = allTickets.filter((ticket) => ticket.status === "en_attente");
    const ticketTypeRows = (event.ticket_types ?? []).map((type) => {
      const sold = ticketList.filter((ticket) => ticket.ticket_type_id === type.id);
      return {
        id: type.id,
        name: type.name,
        price: Number(type.price) || 0,
        quantity: Number(type.quantity) || 0,
        sold: sold.length,
        used: sold.filter((ticket) => ticket.status === "utilise").length,
        remaining: Math.max(0, (Number(type.quantity) || 0) - sold.length),
        revenue: sold.reduce((total, ticket) => total + (Number(ticket.price) || 0), 0),
      };
    });
    const ticketsSold = ticketList.length;
    const revenue = ticketList.reduce((total, ticket) => total + (Number(ticket.price) || 0), 0);
    const ticketsUsed = ticketList.filter((ticket) => ticket.status === "utilise").length;
    const presents = rsvpList.filter((item) => item.status === "present");
    const absents = rsvpList.filter((item) => item.status === "absent");
    const pendings = rsvpList.filter((item) => item.status === "en_attente");
    const answers = presents.length + absents.length;
    const attendanceRate = answers ? Math.round((presents.length / answers) * 100) : 0;

    const contributions = {};
    giftList.forEach((gift) => {
      const key = (gift.sender_name || "Anonyme").trim();
      contributions[key] = (contributions[key] ?? 0) + (Number(gift.amount) || 0);
    });
    const topContributors = Object.entries(contributions)
      .map(([name, amount]) => ({ name, amount }))
      .sort((first, second) => second.amount - first.amount)
      .slice(0, 5);

    const trend = {};
    (visitTrend?.rows ?? []).forEach((row) => {
      const { count, ...rest } = row;
      const key = Object.values(rest).find((value) => typeof value === "string");
      if (key) trend[String(key).slice(0, 10)] = count;
    });
    const days = [...Array(7)].map((_, position) =>
      new Date(Date.now() - (6 - position) * 86400000).toISOString().slice(0, 10),
    );

    return {
      event,
      rsvps: rsvpList,
      gifts: giftList,
      tickets: allTickets,
      pledges: asArray(pledges),
      plan: {
        active: activePlan(activations, event.id),
        waiting:
          activations.find(
            (item) => item.status === "en_attente" && (item.plan === "pro" || item.event_id === event.id),
          ) ?? null,
      },
      messages: asArray(messages),
      stats: {
        visits: (visitTrend?.rows ?? []).reduce((total, row) => total + (row.count ?? 0), 0),
        present: presents.length,
        absent: absents.length,
        pending: pendings.length,
        guests: presents.reduce((total, item) => total + (Number(item.guests) || 1), 0),
        giftsReceived: giftList
          .filter((gift) => gift.status === "recu")
          .reduce((total, gift) => total + (Number(gift.amount) || 0), 0),
        giftsPending: giftList
          .filter((gift) => gift.status === "en_attente")
          .reduce((total, gift) => total + (Number(gift.amount) || 0), 0),
        visitsByDay: days.map((day) => ({ day, count: trend[day] ?? 0 })),
        attendanceRate,
        topContributors,
        fundGoal: Number(event.fund_goal) || 0,
        ticketsSold,
        ticketsWaiting: waitingTickets.length,
        waitingAmount: waitingTickets.reduce((total, ticket) => total + (Number(ticket.price) || 0), 0),
        revenue,
        ticketsUsed,
        ticketsRemaining: ticketsSold - ticketsUsed,
        ticketTypes: ticketTypeRows,
      },
    };
  });

export const createEvent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(eventFields)
  .handler(async ({ data, context }) => {
    const b = client(context);
    const slug = await uniqueSlug(b, data.names || data.title);
    const created = await b.entities.Event.create({ ...data, slug });
    await requestPlan(context, created.id, data.plan).catch((error) =>
      console.error("Demande de formule non enregistrée", error),
    );
    return { id: created.id, slug: created.slug };
  });

export const updateEvent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), data: eventFields }))
  .handler(async ({ data, context }) => {
    const saved = await client(context).entities.Event.update(data.id, data.data);
    if (saved?.slug) forget(`event:${saved.slug}`);
    await requestPlan(context, data.id, data.data.plan);
    return { ok: true };
  });

export const deleteEvent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await b.entities.Event.get(data.id);
    if (event?.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw refuse("Accès réservé à l'organisateur", 403);
    }
    // Effacer la page effacerait aussi la trace de l'argent encaissé et les billets des acheteurs.
    const money = { event_id: data.id, collected_by: "plateforme" };
    const [gifts, tickets] = await Promise.all([
      b.entities.Gift.count({ ...money, $or: moneyAtStake(["recu"]) }),
      b.entities.Ticket.count({ ...money, $or: moneyAtStake(PAID) }),
    ]);
    if (gifts + tickets > 0) {
      throw refuse("Des paiements sont liés à cette page. Dépubliez-la plutôt que de la supprimer.", 409);
    }
    await Promise.all([
      b.entities.Rsvp.deleteMany({ event_id: data.id }),
      b.entities.Gift.deleteMany({ event_id: data.id }),
      b.entities.Pledge.deleteMany({ event_id: data.id }),
      b.entities.Visit.deleteMany({ event_id: data.id }),
      b.entities.Ticket.deleteMany({ event_id: data.id }),
    ]);
    await b.entities.Event.delete(data.id);
    return { ok: true };
  });

// Un compteur indisponible ne doit jamais empêcher l'invité de voir la page.
const optional = (request, name) =>
  request.catch((error) => {
    console.warn(`Compteur indisponible (${name})`, error?.status ?? error?.message);
    return null;
  });

async function loadPublicEvent(b, slug) {
  const event = await findEventBySlug(b, slug);
  if (!event || event.published === false) return null;
  const isTicketing = event.kind === "billetterie";
  const isSupport = event.kind === "soutien";

  const [messages, confirmed, received, soldTickets, pledged] = await Promise.all([
    optional(
      b.entities.GuestMessage.filter({ event_id: event.id }, { sort: "-created_date", limit: 60 }),
      "messages",
    ),
    isTicketing
      ? null
      : optional(
          b.entities.Rsvp.aggregate({
            query: { event_id: event.id, status: "present" },
            sum: ["guests"],
          }),
          "réponses",
        ),
    isTicketing || (!event.fund_goal && !isSupport)
      ? null
      : optional(
          b.entities.Gift.aggregate({
            query: { event_id: event.id, status: "recu" },
            sum: ["amount"],
          }),
          "cadeaux",
        ),
    isTicketing
      ? b.entities.Ticket.aggregate({ query: holdsSeat(event.id), groupBy: "ticket_type_id" })
      : null,
    isSupport && event.needs?.length
      ? optional(
          b.entities.Pledge.aggregate({
            query: { event_id: event.id, status: { $in: ["promis", "recu"] } },
            groupBy: "need_id",
            sum: ["quantity"],
          }),
          "promesses",
        )
      : null,
  ]);

  const base = publicEvent(event);
  const soldMap = {};
  (soldTickets?.rows ?? []).forEach((row) => {
    soldMap[row.ticket_type_id] = row.count;
  });
  const row = confirmed?.rows?.[0];

  const online = isExampleSlug(event.slug) || (await onlinePaymentOpen(b));

  return {
    event: {
      ...base,
      online_payment: online,
      needs: (isSupport ? event.needs ?? [] : []).map((need) => ({
        id: need.id,
        label: need.label,
        quantity: Number(need.quantity) || 1,
        unit: need.unit || "",
        pledged: pledged?.rows?.find((item) => item.need_id === need.id)?.sum_quantity ?? 0,
      })),
      ticket_types: base.ticket_types.map((type) => {
        const sold = soldMap[type.id] ?? 0;
        return { ...type, sold, remaining: Math.max(0, type.quantity - sold) };
      }),
    },
    confirmedCount: row?.count ?? 0,
    confirmedGuests: row?.sum_guests ?? 0,
    messages: asArray(messages),
    giftTotal: received?.rows?.[0]?.sum_amount ?? 0,
    supporters: received?.rows?.[0]?.count ?? 0,
  };
}

export const getPublicEvent = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(140) }))
  .handler(({ data, context }) =>
    remember(`event:${data.slug}`, 30_000, () => loadPublicEvent(service(context), data.slug)),
  );

export const recordVisit = createServerFn({ method: "POST" })
  .validator(z.object({ slug: z.string().min(1).max(140) }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await remember(`owner:${data.slug}`, 300_000, async () => {
      const found = await findEventBySlug(b, data.slug);
      return found && { id: found.id, created_by_id: found.created_by_id };
    });
    if (!event) return { ok: false };
    await b.entities.Visit.create({
      event_id: event.id,
      host_id: event.created_by_id,
      source: "lien",
    });
    return { ok: true };
  });

export const submitRsvp = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(140),
      first_name: z.string().min(1).max(80),
      last_name: z.string().max(80),
      status: z.enum(["present", "absent", "en_attente"]),
      guests: z.number().int().min(0).max(30),
      message: z.string().max(600),
      phone: z.string().max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await findEventBySlug(b, data.slug);
    if (!event) throw Object.assign(new Error("Événement introuvable"), { status: 404 });

    const payload = {
      event_id: event.id,
      host_id: event.created_by_id,
      first_name: data.first_name,
      last_name: data.last_name,
      status: data.status,
      guests: data.status === "present" ? data.guests : 0,
      message: data.message,
      phone: data.phone,
    };

    const existing = asArray(
      await b.entities.Rsvp.filter(
        {
          event_id: event.id,
          first_name: data.first_name,
          last_name: data.last_name,
        },
        { limit: 1 },
      ),
    )[0];

    if (existing) {
      await b.entities.Rsvp.update(existing.id, payload);
      return { ok: true, updated: true };
    }
    await b.entities.Rsvp.create(payload);
    return { ok: true, updated: false };
  });

export const submitGift = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(140),
      sender_name: z.string().min(1).max(120),
      amount: z.number().min(500).max(20000000),
      method: z.enum(["en_ligne", "especes"]),
      message: z.string().max(600),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await findEventBySlug(b, data.slug);
    if (!event || event.published === false) throw refuse("Événement introuvable", 404);
    // Une page d'exemple ne demande jamais d'argent réel.
    const demo = isExampleSlug(event.slug);
    const online = !demo && data.method === "en_ligne";
    if (online && !(await onlinePaymentOpen(b))) throw refuse(CLOSED, 503);
    const reference = `XW-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random()
      .toString(36)
      .slice(2, 4)
      .toUpperCase()}`;
    const created = await b.entities.Gift.create({
      event_id: event.id,
      host_id: event.created_by_id,
      sender_name: data.sender_name,
      amount: data.amount,
      currency: "FCFA",
      method: data.method,
      reference,
      message: data.message,
      status: "en_attente",
      collected_by: online ? "plateforme" : "organisateur",
    });
    const url = online
      ? await openOrCancel(b, "Gift", created, {
          amount: data.amount,
          label: `${event.kind === "soutien" ? "Don" : "Cadeau"} · ${event.names || event.title}`,
        })
      : "";
    return { ok: true, reference, demo, url };
  });

export const submitPledge = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(140),
      need_id: z.string().min(1).max(40),
      quantity: z.number().int().min(1).max(100000),
      name: z.string().trim().min(1).max(120),
      phone: z.string().trim().min(7).max(40),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await findEventBySlug(b, data.slug);
    if (!event || event.published === false || event.kind !== "soutien") throw refuse("Page introuvable", 404);
    if (eventHasEnded(event.event_date)) throw refuse("La collecte est terminée", 410);
    const need = (event.needs ?? []).find((item) => item.id === data.need_id);
    if (!need) throw refuse("Besoin introuvable", 404);
    const total = await b.entities.Pledge.aggregate({
      query: { event_id: event.id, need_id: need.id, status: { $in: ["promis", "recu"] } },
      sum: ["quantity"],
    });
    if ((total?.rows?.[0]?.sum_quantity ?? 0) + data.quantity > need.quantity) {
      throw refuse("Quantité supérieure au besoin restant", 409);
    }
    await b.entities.Pledge.create({
      event_id: event.id,
      host_id: event.created_by_id,
      need_id: need.id,
      label: need.label,
      unit: need.unit || "",
      quantity: data.quantity,
      name: data.name,
      phone: data.phone,
      status: "promis",
    });
    forget(`event:${data.slug}`);
    return { ok: true };
  });

export const settlePledge = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), status: z.enum(["recu", "annule"]) }))
  .handler(async ({ data, context }) => {
    await ownedRecord(context, "Pledge", data.id);
    await service(context).entities.Pledge.update(data.id, { status: data.status });
    return { ok: true };
  });

export const submitMessage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(140),
      name: z.string().min(1).max(120),
      message: z.string().min(1).max(600),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await findEventBySlug(b, data.slug);
    if (!event) throw Object.assign(new Error("Événement introuvable"), { status: 404 });
    await b.entities.GuestMessage.create({
      event_id: event.id,
      host_id: event.created_by_id,
      name: data.name,
      message: data.message,
    });
    return { ok: true };
  });

export const deleteMessage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    await client(context).entities.GuestMessage.delete(data.id);
    return { ok: true };
  });

export const setGiftStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1).max(120),
      status: z.enum(["en_attente", "recu"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const gift = await ownedRecord(context, "Gift", data.id);
    if (gift.collected_by === "plateforme") throw refuse("Ce paiement est géré par Xéwlé", 409);
    await service(context).entities.Gift.update(data.id, { status: data.status });
    return { ok: true };
  });

export const searchPlaces = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ query: z.string().min(3).max(140) }))
  .handler(async ({ data }) => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=fr&q=${encodeURIComponent(data.query)}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "XewleBot/1.0 (invitations evenements)", Accept: "application/json" },
    });
    if (!response.ok) return { results: [] };
    const payload = await response.json();
    if (!Array.isArray(payload)) return { results: [] };
    return {
      results: payload.map((item) => ({
        label: item.display_name,
        lat: Number(item.lat),
        lon: Number(item.lon),
      })),
    };
  });

const TICKET_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomTicketCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let raw = "";
  for (let index = 0; index < 12; index += 1) {
    raw += TICKET_ALPHABET[bytes[index] % TICKET_ALPHABET.length];
  }
  return `XW-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

async function uniqueTicketCode(b) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const code = randomTicketCode();
    const existing = asArray(
      await b.entities.Ticket.filter({ code_key: normalizeTicketCode(code) }, { limit: 1 }),
    );
    if (!existing.length) return code;
  }
  return `${randomTicketCode()}-${Date.now().toString(36).toUpperCase()}`;
}

function eventHasEnded(eventDate) {
  const [datePart] = String(eventDate || "").split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return false;
  // Une soirée continue après minuit : les billets restent valables jusqu'au lendemain midi.
  return Date.UTC(year, month - 1, day, 23, 59) + 12 * 3600 * 1000 < Date.now();
}

const eventSummary = (event) => ({
  slug: event.slug,
  names: event.names,
  event_date: event.event_date,
  venue_name: event.venue_name || "",
  venue_address: event.venue_address || "",
});

const publicTicket = (ticket) => ({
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

export const purchaseTicket = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slug: z.string().min(1).max(140),
      ticket_type_id: z.string().min(1).max(60),
      first_name: z.string().min(1).max(80),
      last_name: z.string().min(1).max(80),
      phone: z.string().max(40),
      promo_code: z.string().max(30),
      method: z.enum(["en_ligne", "especes"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = service(context);
    const event = await findEventBySlug(b, data.slug);
    if (!event || event.published === false) {
      throw Object.assign(new Error("Événement introuvable"), { status: 404 });
    }
    if ((event.kind || "faire_part") !== "billetterie") {
      throw Object.assign(new Error("Cet événement n'est pas une billetterie"), { status: 400 });
    }

    if (eventHasEnded(event.event_date)) throw refuse("La billetterie est fermée", 410);

    const type = (event.ticket_types ?? []).find((item) => item.id === data.ticket_type_id);
    if (!type) throw Object.assign(new Error("Type de ticket introuvable"), { status: 404 });

    const soldRows = await b.entities.Ticket.aggregate({
      query: { ...holdsSeat(event.id), ticket_type_id: type.id },
    });
    const sold = soldRows?.rows?.[0]?.count ?? 0;
    const quantity = Number(type.quantity) || 0;
    if (sold >= quantity) {
      throw Object.assign(new Error("Ce type de ticket est épuisé"), { status: 409 });
    }

    const code = await uniqueTicketCode(b);
    const reference = `XW-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random()
      .toString(36)
      .slice(2, 4)
      .toUpperCase()}`;

    // L'acheteur paie le prix affiché : tarif early-bird puis code promo, sans frais ajoutés.
    const basePrice =
      earlyBirdActive(type.early_until) && Number(type.early_price) > 0
        ? Number(type.early_price)
        : Number(type.price) || 0;
    const requested = String(data.promo_code || "").trim().toUpperCase();
    const promo = requested
      ? (event.promo_codes ?? []).find(
          (item) =>
            item.active !== false && String(item.code || "").trim().toUpperCase() === requested,
        )
      : null;
    const discount = promo ? Math.min(90, Math.max(0, Number(promo.percent) || 0)) : 0;
    const price = Math.max(0, Math.round(basePrice * (1 - discount / 100)));

    const demo = isExampleSlug(event.slug);
    const online = !demo && price > 0 && data.method === "en_ligne";
    if (online && !(await onlinePaymentOpen(b))) throw refuse(CLOSED, 503);

    const created = await b.entities.Ticket.create({
      event_id: event.id,
      host_id: event.created_by_id,
      ticket_type_id: type.id,
      ticket_type_name: type.name,
      price,
      promo_code: promo ? String(promo.code).trim().toUpperCase() : "",
      currency: "FCFA",
      buyer_first_name: data.first_name,
      buyer_last_name: data.last_name,
      phone: data.phone,
      code,
      code_key: normalizeTicketCode(code),
      method: data.method,
      reference,
      // Un billet payant n'est valable qu'après confirmation du paiement ; un billet gratuit l'est tout de suite.
      status: price > 0 ? "en_attente" : "valide",
      collected_by: online ? "plateforme" : "organisateur",
    });
    const url = online
      ? await openOrCancel(b, "Ticket", created, { amount: price, label: `Billet ${type.name} · ${event.names || event.title}` })
      : "";
    forget(`event:${data.slug}`);

    return {
      ok: true,
      url,
      ticket: publicTicket(created),
      event: eventSummary(event),
      demo,
    };
  });

export const getTicketByCode = createServerFn({ method: "GET" })
  .validator(z.object({ code: z.string().min(3).max(120) }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const key = normalizeTicketCode(data.code);
    if (!key) return null;
    const found = asArray(await b.entities.Ticket.filter({ code_key: key }, { limit: 1 }))[0];
    if (!found) return null;
    let event = null;
    try {
      event = await b.entities.Event.get(found.event_id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!event) return null;
    let ticket = found;
    const online = found.status === "en_attente" && found.collected_by === "plateforme";
    if (online && (await refreshTarget(b, "Ticket", found.id))) ticket = await b.entities.Ticket.get(found.id);
    return {
      ticket: publicTicket(ticket),
      online: online && ticket.status === "en_attente",
      event: {
        ...eventSummary(event),
        kind: event.kind || "faire_part",
        event_type: event.event_type,
        theme: event.theme || "elegant",
        palette: event.palette ?? null,
        cover_image: event.cover_image || "",
      },
      expired: eventHasEnded(event.event_date),
    };
  });

// Espèces reçues par l'organisateur : le billet devient valable, sans rien ajouter au solde retirable.
export const settleTicket = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120), action: z.enum(["confirmer", "annuler"]) }))
  .handler(async ({ data, context }) => {
    const ticket = await ownedRecord(context, "Ticket", data.id);
    if (ticket.collected_by === "plateforme") throw refuse("Ce paiement est géré par Xéwlé", 409);
    const done = await moveTicket(service(context), ticket.id, "en_attente", {
      status: data.action === "confirmer" ? "valide" : "annule",
    });
    if (!done) throw refuse("Ce billet a déjà été traité", 409);
    return { ok: true };
  });

// Le changement ne se fait que si le billet est encore dans l'état attendu : deux scans simultanés ne passent pas tous les deux.
async function moveTicket(b, id, from, values) {
  const result = await b.entities.Ticket.updateMany({ id, status: from }, { $set: values });
  return (result?.updated ?? 0) === 1;
}

const canScan = (event, user) =>
  user.role === "admin" ||
  event.created_by_id === user.id ||
  (event.staff_emails ?? []).includes(String(user.email || "").toLowerCase());

export const verifyTicket = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ code: z.string().min(3).max(120), paid: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const b = service(context);
    const key = normalizeTicketCode(data.code);
    if (!key) return { status: "introuvable" };

    const found = asArray(await b.entities.Ticket.filter({ code_key: key }, { limit: 1 }))[0];
    if (!found) return { status: "introuvable" };

    let event = null;
    try {
      event = await b.entities.Event.get(found.event_id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
    if (!event) return { status: "introuvable" };
    if (!canScan(event, context.user)) return { status: "non_autorise" };

    const ticket = publicTicket(found);
    const info = eventSummary(event);
    if (eventHasEnded(event.event_date)) return { status: "expire", ticket, event: info };
    if (found.status === "annule") return { status: "annule", ticket, event: info };
    if (found.status === "utilise") return { status: "deja_utilise", ticket, event: info };
    if (found.status === "en_attente" && !data.paid) return { status: "a_payer", ticket, event: info };

    const usedAt = new Date().toISOString();
    // Réglé en espèces à la porte : cet argent n'est pas passé par Xéwlé, il ne doit pas gonfler le solde.
    const cash = found.status === "en_attente" ? { method: "especes", collected_by: "organisateur" } : {};
    const entered = await moveTicket(b, found.id, found.status, { status: "utilise", used_at: usedAt, ...cash });
    if (!entered) return { status: "deja_utilise", ticket, event: info };
    return { status: "valide", ticket: { ...ticket, status: "utilise", used_at: usedAt }, event: info };
  });
