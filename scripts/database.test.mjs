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
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb, last_sign_in_at timestamptz);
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

test("le pilotage mesure l'argent réel, sans les exemples, et reste réservé au serveur", async () => {
  const rows = async (sql) => (await as(null, sql, "service_role"))[0].r;
  await db.exec(`
    insert into public.events (id, slug, names, kind, event_date, created_by_id) values ('pay1', 'vrai-concert', 'Vrai concert', 'billetterie', '2027-01-01', '${OTHER}');
    insert into public.tickets (id, event_id, host_id, price, fee, buyer_first_name, code, code_key, status, collected_by, method)
      values ('tk1', 'pay1', '${OTHER}', 10000, 600, 'Awa', 'P1', 'P1', 'valide', 'plateforme', 'en_ligne');
    insert into public.checkouts (id, kind, target_id, provider, mode, token, url, amount, status, paid_at) values
      ('c1', 'Ticket', 'tk1', 'paydunya', 'live', 't', 'u', 10000, 'paye', now()),
      ('c2', 'Ticket', 'tk1', 'paydunya', 'live', 't', 'u', 10000, 'rembourse', now()),
      ('c3', 'Test', '', 'paydunya', 'live', 't', 'u', 500, 'paye', now()),
      ('c4', 'Ticket', 'tk1', 'paydunya', 'test', 't', 'u', 7000, 'paye', now());
    update public.checkouts set refunded_at = now() where id = 'c2';
    update public.withdrawals set status = 'refuse';
    insert into public.withdrawals (host_id, amount, method, phone, status, processed_at) values ('${OTHER}', 4000, 'wave', '7', 'traite', now()::text);
  `);
  const report = await rows("select public.admin_report(30, array['exemple-match']) r");
  assert.equal(report.series.length, 60);
  const today = report.series.at(-1);
  assert.deepEqual([today.money_in, today.money_out, today.earned, today.tickets >= 1], [20000, 14000, 600, true]);
  assert.equal(report.totals.owed, 5400);
  assert.equal(report.top_events[0].names, "Vrai concert");
  assert.equal(report.plans.decouverte, 1);
  const users = await rows("select public.admin_users('autre', '', 'gains', 10, 0) r");
  assert.deepEqual([users.total, users.items[0].earned, users.items[0].withdrawn], [1, 600, 4000]);
  assert.equal((await rows("select public.admin_events('concert', '', 'gains', '{}', 10, 0) r")).items[0].sales, 20000);
  assert.ok((await rows("select public.admin_activity('', now() + interval '1 day', '{}', 50) r")).length > 5);
  assert.equal((await rows("select public.admin_ledger(30) r")).length, 4);
  for (const call of ["admin_report(30, '{}')", "admin_users('', '', '', 1, 0)", "admin_ledger(30)"]) {
    await assert.rejects(as(OWNER, `select public.${call}`), /permission denied/);
  }
});

test("un compte suspendu ne lève pas sa suspension et n'écrit plus", async () => {
  await db.exec("update public.events set suspended = true where id = 'pay1'");
  const [row] = await as(OTHER, "update public.events set suspended = false, title = 'x' where id = 'pay1' returning suspended");
  assert.equal(row.suspended, true);
  await db.exec(`update public.profiles set suspended = true where id = '${OTHER}'`);
  await assert.rejects(as(OTHER, "update public.events set title = 'y' where id = 'pay1' returning id"), /Compte suspendu/);
});
