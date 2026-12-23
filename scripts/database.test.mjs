// Rejoue la migration et l'import sur un vrai Postgres en mémoire, puis vérifie les règles d'accès.
/* global URL */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const read = (path) => readFileSync(new URL(`../supabase/${path}`, import.meta.url), "utf8");
const OWNER = "11111111-1111-1111-1111-111111111111";
const OTHER = "22222222-2222-2222-2222-222222222222";
const FAKE = "33333333-3333-3333-3333-333333333333";
const PREVIOUS = "6b2ac32bd6a9a52bf883f823";
const db = new PGlite();

async function as(user, sql, role = user ? "authenticated" : "anon") {
  await db.exec(`set role ${role}; select set_config('test.uid', '${user ?? ""}', false);`);
  try {
    return (await db.query(sql)).rows;
  } finally {
    await db.exec("reset role");
  }
}

before(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage;
    grant usage on schema auth, public, storage to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant insert on storage.objects to authenticated;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:cardinality(string_to_array(name, '/')) - 1] $$;
  `);
  const [first, ...next] = readdirSync(new URL("../supabase/migrations/", import.meta.url)).sort();
  await db.exec(read(`migrations/${first}`));
  await db.exec(read("seed.sql"));
  for (const file of next) await db.exec(read(`migrations/${file}`));
  await db.exec(`
    insert into private.admin_emails values ('admin@exemple.com', '${PREVIOUS}');
    insert into auth.users values ('${FAKE}', 'admin@exemple.com', null, '{}');
  `);
});

test("un e-mail non confirmé ne donne aucun droit", async () => {
  const [{ role }] = await as(FAKE, `select role from public.profiles where id = '${FAKE}'`);
  assert.equal(role, "user");
  assert.equal((await as(FAKE, "select id from public.events")).length, 0);
  await db.exec(`delete from auth.users where id = '${FAKE}'`);
});

test("l'administrateur confirmé récupère ses pages", async () => {
  await db.exec(`
    insert into auth.users values ('${OWNER}', 'Admin@exemple.com', now(), '{"full_name":"Admin"}');
    insert into auth.users values ('${OTHER}', 'autre@exemple.com', now(), '{}');
  `);
  const [{ count }] = await as(OWNER, `select count(*)::int from public.events where created_by_id = '${OWNER}'`);
  assert.equal(count, 9);
  for (const table of ["rsvps", "gifts", "tickets", "guest_messages"]) {
    const left = await as(null, `select id from public.${table} where host_id = '${PREVIOUS}'`, "service_role");
    assert.equal(left.length, 0, table);
  }
});

test("un organisateur ne voit que ses données", async () => {
  for (const table of ["events", "rsvps", "gifts", "tickets", "guest_messages"]) {
    assert.equal((await as(OTHER, `select id from public.${table}`)).length, 0, table);
  }
  assert.equal((await as(OTHER, "select id from public.profiles")).length, 1);
  await as(OTHER, "update public.events set title = 'pris' returning id");
  assert.equal((await as(OWNER, "select id from public.events where title = 'pris'")).length, 0);
});

test("personne n'écrit de ticket, de cadeau, de retrait ou de rôle depuis un navigateur", async () => {
  const refused = /permission denied|row-level security/;
  await assert.rejects(as(OTHER, "update public.tickets set status = 'valide'"), refused);
  await assert.rejects(as(OTHER, "insert into public.gifts (event_id, sender_name, amount) values ('x', 'x', 1)"), refused);
  await assert.rejects(as(OTHER, `insert into public.withdrawals (host_id, amount, method, phone) values ('${OTHER}', 1, 'wave', '7')`), refused);
  await assert.rejects(as(OTHER, "update public.profiles set role = 'admin'"), refused);
  await assert.rejects(as(OWNER, "select * from public.payment_providers"), refused);
  await assert.rejects(as(OTHER, "select * from private.admin_emails"), refused);
  await assert.rejects(as(OTHER, `insert into public.events (slug, names, event_date, created_by_id) values ('z', 'z', '2027', '${OWNER}')`), refused);
  for (const table of ["events", "tickets", "platform_settings"]) {
    await assert.rejects(as(null, `select * from public.${table}`), refused, table);
  }
});

test("chacun n'envoie des photos que dans son dossier", async () => {
  await as(OTHER, `insert into storage.objects (bucket_id, name) values ('photos', '${OTHER}/a.jpg')`);
  await assert.rejects(as(OTHER, `insert into storage.objects (bucket_id, name) values ('photos', '${OWNER}/a.jpg')`), /row-level/);
});

const aggregate = (...args) => `select public.aggregate_rows(${args.join(", ")}) as r`;

test("les totaux sont justes, respectent les droits et résistent à l'injection", async () => {
  const query = aggregate("'gifts'", `'{"status":"recu"}'`, "'{}'", "'{amount}'");
  const [{ r }] = await as(OWNER, query);
  assert.deepEqual(r, [{ count: 2, sum_amount: 75000 }]);
  assert.equal((await as(OTHER, query))[0].r[0].count, 0);

  const [{ r: seats }] = await as(null, aggregate("'tickets'", `'{"$or":[{"status":{"$in":["valide","utilise"]}},{"status":"en_attente","created_date":{"$gt":"2026-01-01T00:00:00Z"}}]}'`, "'{ticket_type_id}'"), "service_role");
  assert.equal(seats.reduce((total, row) => total + row.count, 0), 4);

  const [{ r: days }] = await as(OWNER, aggregate("'rsvps'", "'{}'", "'{}'", "'{}'", "'created_date'"));
  assert.deepEqual(days, [{ count: 6, created_date: "2026-12-22" }]);

  const [{ r: none }] = await as(OWNER, aggregate("'gifts'", `'{"status":"x'' or true --"}'`));
  assert.equal(none[0].count, 0);
  await assert.rejects(as(OWNER, aggregate("'payment_providers'")), /Table inconnue/);
  await assert.rejects(as(null, aggregate("'events'")), /permission denied/);
});

test("un organisateur n'a jamais deux retraits en cours", async () => {
  const ask = `insert into public.withdrawals (host_id, amount, method, phone) values ('${OTHER}', 500, 'wave', '770000000')`;
  await db.exec(ask);
  await assert.rejects(db.exec(ask), /withdrawals_one_pending/);
  await db.exec(`update public.withdrawals set status = 'traite' where host_id = '${OTHER}'`);
  await db.exec(ask);
});

test("les liens des agents et le journal d'entrée restent invisibles hors du serveur", async () => {
  await db.exec(`insert into public.gate_agents (event_id, host_id, name, token) select id, created_by_id, 'Moussa', repeat('a', 32) from public.events limit 1`);
  for (const table of ["gate_agents", "scans", "gate_tally"]) {
    await assert.rejects(as(OWNER, `select * from public.${table}`), /permission denied/);
    await assert.rejects(as(null, `select * from public.${table}`), /permission denied/);
  }
});
