import { createClient } from "@supabase/supabase-js";

// Accès aux données depuis le serveur. Deux identités :
// - `entities` agit comme la personne connectée, avec les règles d'accès de la base ;
// - `asServiceRole.entities` agit comme le site : à n'utiliser qu'après avoir vérifié les droits.
const TABLES = {
  Event: "events",
  Rsvp: "rsvps",
  Gift: "gifts",
  Ticket: "tickets",
  Visit: "visits",
  GuestMessage: "guest_messages",
  Pledge: "pledges",
  Withdrawal: "withdrawals",
  PlanActivation: "plan_activations",
  GateAgent: "gate_agents",
  Scan: "scans",
  GateTally: "gate_tally",
  Checkout: "checkouts",
  PaymentProvider: "payment_providers",
  PlatformSetting: "platform_settings",
  User: "profiles",
};

const env = (name) => process.env[name] || import.meta.env[name] || "";

function required(name) {
  const value = env(name);
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`);
  return value;
}

const OPTIONS = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function fail(error, status) {
  const code = error?.code === "PGRST116" ? 404 : error?.code === "42501" ? 403 : status >= 400 ? status : 500;
  throw Object.assign(new Error(code === 404 ? "Introuvable" : error?.message || "Erreur de base de données"), {
    status: code,
  });
}

// Un champ vide est absent de la réponse, jamais « null » : les formulaires et validations s'y attendent.
const clean = (row) =>
  row && typeof row === "object" ? Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)) : row;

async function run(request) {
  const { data, error, status, count } = await request;
  if (error) fail(error, status);
  return count ?? (Array.isArray(data) ? data.map(clean) : data && clean(data));
}

const OPERATORS = { $gt: "gt", $gte: "gte", $lt: "lt", $lte: "lte", $ne: "neq" };
const quoted = (value) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

// Chaque condition devient un triplet [champ, opérateur, valeur].
const conditions = (query) =>
  Object.entries(query).flatMap(([field, value]) => {
    if (value === null) return [[field, "is", null]];
    if (typeof value !== "object") return [[field, "eq", value]];
    return Object.entries(value).map(([operator, operand]) => {
      if (operator === "$in") return [field, "in", operand];
      if (!OPERATORS[operator]) throw new Error(`Opérateur inconnu : ${operator}`);
      return [field, OPERATORS[operator], operand];
    });
  });

const asText = ([field, operator, value]) =>
  `${field}.${operator}.${operator === "in" ? `(${value.map(quoted).join(",")})` : value === null ? "null" : quoted(value)}`;

function where(request, query = {}) {
  const { $or: alternatives, ...rest } = query;
  let result = request;
  for (const [field, operator, value] of conditions(rest)) {
    result = operator === "in" ? result.in(field, value) : operator === "is" ? result.is(field, null) : result.filter(field, operator, value);
  }
  return alternatives ? result.or(alternatives.map((item) => `and(${conditions(item).map(asText).join(",")})`).join(",")) : result;
}

function page(request, { sort, limit = 50 } = {}) {
  const ordered = sort ? request.order(sort.replace(/^-/, ""), { ascending: !sort.startsWith("-") }) : request;
  return ordered.limit(limit);
}

function entity(client, name) {
  const table = TABLES[name];
  if (!table) throw new Error(`Table inconnue : ${name}`);
  const from = () => client.from(table);
  const aggregate = async ({ query = {}, groupBy = [], sum = [], dateBucket } = {}) => ({
    rows: await run(
      client.rpc("aggregate_rows", {
        source: table,
        filter: query,
        group_fields: [groupBy].flat(),
        sum_fields: [sum].flat(),
        day_field: dateBucket?.field ?? null,
      }),
    ),
  });

  return {
    get: (id) => run(from().select("*").eq("id", id).single()),
    filter: async (query, options) => ({ items: await run(page(where(from().select("*"), query), options)) }),
    list: async (options = {}, limit) => {
      if (options.distinct) {
        const { rows } = await aggregate({ groupBy: options.distinct });
        return { items: rows.map((row) => row[options.distinct]) };
      }
      const settings = typeof options === "string" ? { sort: options, limit } : options;
      return { items: await run(page(from().select("*"), settings)) };
    },
    count: (query) => run(where(from().select("id", { count: "exact", head: true }), query)),
    aggregate,
    create: (data) => run(from().insert(data).select().single()),
    update: (id, data) => run(from().update(data).eq("id", id).select().single()),
    updateMany: async (query, { $set }) => ({ updated: (await run(where(from().update($set), query).select("id"))).length }),
    delete: (id) => run(from().delete().eq("id", id)),
    deleteMany: (query) => {
      if (!Object.keys(query ?? {}).length) throw new Error("Suppression sans condition refusée");
      return run(where(from().delete(), query));
    },
  };
}

const entities = (client) =>
  Object.fromEntries(Object.keys(TABLES).map((name) => [name, entity(client, name)]));

let service;
let serviceClient;
const serviceEntities = () => {
  serviceClient ??= createClient(required("VITE_SUPABASE_URL"), required("SUPABASE_SECRET_KEY"), OPTIONS);
  return (service ??= entities(serviceClient));
};

export function createDb(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  let visitor;
  const client = () =>
    (visitor ??= createClient(required("VITE_SUPABASE_URL"), required("VITE_SUPABASE_PUBLISHABLE_KEY"), {
      ...OPTIONS,
      ...(token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}),
    }));

  return {
    get entities() {
      return entities(client());
    },
    asServiceRole: {
      get entities() {
        return serviceEntities();
      },
      rpc: (name, args) => {
        serviceEntities();
        return run(serviceClient.rpc(name, args));
      },
    },
    async currentUser() {
      if (!token) return null;
      const { data, error } = await client().auth.getClaims(token);
      if (error || !data?.claims?.sub) return null;
      return run(client().from("profiles").select("*").eq("id", data.claims.sub).maybeSingle());
    },
  };
}
