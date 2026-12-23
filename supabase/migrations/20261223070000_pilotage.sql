-- Tableau de bord du super administrateur.

-- D'où viennent les visites : région et type d'appareil seulement, jamais l'adresse IP.
alter table public.visits alter column event_id drop not null;
alter table public.visits add column page text not null default 'evenement';
alter table public.visits add column country text;
alter table public.visits add column region text;
alter table public.visits add column device text;
create index on public.visits (created_date);
create index on public.tickets (created_date);

-- Un compte suspendu n'entre plus ; une page suspendue n'est plus visible, même republiée par son auteur.
alter table public.profiles add column suspended boolean not null default false;
alter table public.events add column suspended boolean not null default false;
create index on public.profiles (created_date);

alter table public.checkouts add column refunded_at timestamptz;
alter table public.checkouts drop constraint checkouts_status_check;
alter table public.checkouts add constraint checkouts_status_check
  check (status in ('ouvert', 'paye', 'echoue', 'doublon', 'rembourse'));

-- Argent réellement reçu en ligne. Les paiements de contrôle et le mode test n'y figurent pas.
create view private.payments as
  select c.id, c.paid_at, c.kind, c.amount, c.status, c.label, c.provider, c.refunded_at,
    coalesce(t.event_id, g.event_id, p.event_id) as event_id,
    coalesce(t.host_id, g.host_id, p.host_id) as host_id,
    p.plan,
    case when c.status <> 'paye' then 0
      when c.kind = 'PlanActivation' then c.amount
      else coalesce(t.fee, g.fee, 0) end as earned
  from public.checkouts c
  left join public.tickets t on c.kind = 'Ticket' and t.id = c.target_id
  left join public.gifts g on c.kind = 'Gift' and g.id = c.target_id
  left join public.plan_activations p on c.kind = 'PlanActivation' and p.id = c.target_id
  where c.mode = 'live' and c.kind <> 'Test' and c.status in ('paye', 'doublon', 'rembourse');

-- Argent sorti : retraits envoyés et remboursements.
create view private.payouts as
  select w.id, coalesce(w.processed_at::timestamptz, w.updated_date) as paid_at, 'Retrait' as kind, w.amount, w.host_id, w.reference as label
  from public.withdrawals w where w.status = 'traite'
  union all
  select id, refunded_at, 'Remboursement', amount, host_id, label from private.payments where status = 'rembourse';

create view private.host_plans as
  select p.id as host_id,
    case when exists (select 1 from public.plan_activations a where a.host_id = p.id::text and a.status = 'active' and a.plan = 'pro'
        and nullif(a.expires_at, '')::timestamptz > now()) then 'pro'
      when exists (select 1 from public.plan_activations a where a.host_id = p.id::text and a.status = 'active' and a.plan = 'pack') then 'pack'
      else 'decouverte' end as plan
  from public.profiles p;

create or replace function public.admin_report(p_days int, p_examples text[]) returns jsonb
language sql stable security definer set search_path = ''
as $$
with bounds as (
  select (now() at time zone 'UTC')::date as today, (now() at time zone 'UTC')::date - p_days + 1 as since
), days as (
  -- Deux périodes d'affilée : la seconde moitié est la période affichée, la première sert de comparaison.
  select d::date as day from bounds, generate_series(today - 2 * p_days + 1, today, interval '1 day') d
), ev as (
  select * from public.events where not slug = any(p_examples)
), v as (
  select v.* from public.visits v where v.created_date >= (select min(day) from days)
    and (v.event_id is null or v.event_id in (select id from ev))
), series as (
  select d.day,
    (select count(*) from public.profiles x where x.role <> 'admin' and (x.created_date at time zone 'UTC')::date = d.day) as signups,
    (select count(*) from ev x where (x.created_date at time zone 'UTC')::date = d.day) as events,
    coalesce(vd.n, 0) as visits,
    coalesce(td.n, 0) as tickets,
    coalesce(pd.amount, 0) as money_in, coalesce(pd.earned, 0) as earned,
    coalesce(od.amount, 0) as money_out
  from days d
  left join (select (created_date at time zone 'UTC')::date as day, count(*) n from v group by 1) vd using (day)
  left join (select (created_date at time zone 'UTC')::date as day, count(*) n from public.tickets
    where status in ('valide', 'utilise') and event_id in (select id from ev) group by 1) td using (day)
  left join (select (paid_at at time zone 'UTC')::date as day, sum(amount) amount, sum(earned) earned from private.payments group by 1) pd using (day)
  left join (select (paid_at at time zone 'UTC')::date as day, sum(amount) amount from private.payouts group by 1) od using (day)
), cur as (select v.* from v, bounds where (v.created_date at time zone 'UTC')::date >= since
), pay as (select p.* from private.payments p, bounds where (p.paid_at at time zone 'UTC')::date >= since)
select jsonb_build_object(
  'series', (select jsonb_agg(to_jsonb(s) order by day) from series s),
  'totals', jsonb_build_object(
    'users', (select count(*) from public.profiles where role <> 'admin'),
    'active_users', (select count(*) from auth.users u join public.profiles p on p.id = u.id, bounds
      where p.role <> 'admin' and (u.last_sign_in_at at time zone 'UTC')::date >= since),
    'suspended', (select count(*) from public.profiles where suspended),
    'events', (select count(*) from ev),
    'online', (select count(*) from ev where published and not suspended),
    'upcoming', (select count(*) from ev, bounds where left(event_date, 10) >= today::text),
    'hosts', (select count(distinct created_by_id) from ev),
    'tickets', (select count(*) from public.tickets where status in ('valide', 'utilise') and event_id in (select id from ev)),
    'used', (select count(*) from public.tickets where status = 'utilise' and event_id in (select id from ev)),
    'rsvps', (select count(*) from public.rsvps where event_id in (select id from ev)),
    'money_in', (select coalesce(sum(amount), 0) from private.payments),
    'money_out', (select coalesce(sum(amount), 0) from private.payouts),
    'earned', (select coalesce(sum(earned), 0) from private.payments),
    'owed', (select coalesce(sum(amount - earned), 0) from private.payments where status = 'paye' and kind <> 'PlanActivation')
      - (select coalesce(sum(amount), 0) from public.withdrawals where status = 'traite'),
    'to_refund', (select coalesce(sum(amount), 0) from private.payments where status = 'doublon')),
  'plans', (select jsonb_object_agg(plan, n) from (select h.plan, count(*) n from private.host_plans h
    join public.profiles p on p.id = h.host_id where p.role <> 'admin' group by 1) x),
  'earned_by', (select jsonb_object_agg(k, n) from (select case when kind = 'PlanActivation' then coalesce(plan, 'pack') else kind end k,
    sum(earned) n from pay group by 1) x),
  'kinds', (select jsonb_object_agg(kind, n) from (select kind, count(*) n from ev group by 1) x),
  'types', (select jsonb_agg(x) from (select event_type as id, count(*) n from ev group by 1 order by 2 desc limit 8) x),
  'devices', (select jsonb_object_agg(k, n) from (select coalesce(device, 'inconnu') k, count(*) n from cur group by 1) x),
  'sources', (select jsonb_agg(x) from (select coalesce(nullif(source, ''), 'direct') as id, count(*) n from cur group by 1 order by 2 desc limit 8) x),
  'pages', (select jsonb_object_agg(page, n) from (select page, count(*) n from cur group by 1) x),
  'hours', (select jsonb_agg(x) from (select extract(isodow from created_date at time zone 'UTC')::int as dow,
    extract(hour from created_date at time zone 'UTC')::int as hour, count(*) n from cur group by 1, 2) x),
  'regions', (select jsonb_agg(x) from (select coalesce(country, '') country, case when country = 'SN' then region end region, count(*) n
    from cur group by 1, 2 order by 3 desc limit 60) x),
  'places', (select jsonb_agg(x) from (select e.id, e.latitude lat, e.longitude lng, e.venue_address address, e.created_by_id host,
    (e.created_date at time zone 'UTC')::date >= since as fresh,
    coalesce((select sum(amount) from pay where pay.event_id = e.id and pay.kind <> 'PlanActivation'), 0) sales,
    (select count(*) from public.tickets t where t.event_id = e.id and t.status in ('valide', 'utilise')) tickets
    from ev e, bounds order by e.created_date desc limit 3000) x),
  'funnel', jsonb_build_object(
    'visits', (select count(*) from cur where page <> 'evenement'),
    'signups', (select count(*) from public.profiles, bounds where role <> 'admin' and (created_date at time zone 'UTC')::date >= since),
    'creators', (select count(*) from public.profiles p, bounds where p.role <> 'admin' and (p.created_date at time zone 'UTC')::date >= since
      and exists (select 1 from ev where ev.created_by_id = p.id::text)),
    'sellers', (select count(*) from public.profiles p, bounds where p.role <> 'admin' and (p.created_date at time zone 'UTC')::date >= since
      and exists (select 1 from private.payments x where x.host_id = p.id::text))),
  'top_events', (select jsonb_agg(x) from (select e.id, e.names, e.kind, sum(pay.amount) sales, sum(pay.earned) earned, count(*) n
    from pay join ev e on e.id = pay.event_id group by 1, 2, 3 order by 5 desc, 4 desc limit 8) x),
  'top_hosts', (select jsonb_agg(x) from (select p.id, coalesce(nullif(p.full_name, ''), p.email) as name, sum(pay.amount) sales, sum(pay.earned) earned
    from pay join public.profiles p on p.id::text = pay.host_id group by 1, 2 order by 4 desc, 3 desc limit 8) x)
) $$;

create or replace function public.admin_users(p_search text, p_plan text, p_sort text, p_limit int, p_offset int) returns jsonb
language sql stable security definer set search_path = ''
as $$
with rows as (
  select p.id, p.email, p.full_name, p.role, p.suspended, p.created_date, u.last_sign_in_at, h.plan,
    (select max(nullif(a.expires_at, '')) from public.plan_activations a where a.host_id = p.id::text and a.status = 'active' and a.plan = 'pro') as pro_until,
    (select count(*) from public.events e where e.created_by_id = p.id::text) as events,
    coalesce(m.sales, 0) as sales, coalesce(m.earned, 0) as earned,
    coalesce((select sum(w.amount) from public.withdrawals w where w.host_id = p.id::text and w.status = 'traite'), 0) as withdrawn
  from public.profiles p
  left join auth.users u on u.id = p.id
  join private.host_plans h on h.host_id = p.id
  left join (select host_id, sum(amount) sales, sum(earned) earned from private.payments group by 1) m on m.host_id = p.id::text
  where (p_search = '' or position(lower(p_search) in lower(p.email || ' ' || p.full_name)) > 0)
    and (p_plan = '' or h.plan = p_plan or (p_plan = 'suspendu' and p.suspended))
)
select jsonb_build_object('total', (select count(*) from rows), 'items', coalesce((select jsonb_agg(x) from (
  select * from rows order by
    case p_sort when 'ventes' then sales when 'gains' then earned when 'evenements' then events end desc nulls last,
    case when p_sort = 'activite' then last_sign_in_at end desc nulls last, created_date desc
  limit p_limit offset p_offset) x), '[]'::jsonb)) $$;

create or replace function public.admin_events(p_search text, p_kind text, p_sort text, p_examples text[], p_limit int, p_offset int) returns jsonb
language sql stable security definer set search_path = ''
as $$
with rows as (
  select e.id, e.slug, e.names, e.kind, e.event_type, e.event_date, e.created_date, e.published, e.suspended, e.venue_address,
    coalesce(nullif(p.full_name, ''), p.email, '') as host,
    (select count(*) from public.visits v where v.event_id = e.id) as visits,
    (select count(*) from public.tickets t where t.event_id = e.id and t.status in ('valide', 'utilise')) as tickets,
    (select count(*) from public.tickets t where t.event_id = e.id and t.status = 'utilise') as used,
    (select count(*) from public.rsvps r where r.event_id = e.id) as rsvps,
    coalesce(m.sales, 0) as sales, coalesce(m.earned, 0) as earned
  from public.events e
  left join public.profiles p on p.id::text = e.created_by_id
  left join (select event_id, sum(amount) sales, sum(earned) earned from private.payments group by 1) m on m.event_id = e.id
  where not e.slug = any(p_examples)
    and (p_search = '' or position(lower(p_search) in lower(e.names || ' ' || coalesce(p.email, '') || ' ' || coalesce(p.full_name, '') || ' ' || coalesce(e.venue_address, ''))) > 0)
    and (p_kind = '' or e.kind = p_kind or (p_kind = 'suspendu' and e.suspended))
)
select jsonb_build_object('total', (select count(*) from rows), 'items', coalesce((select jsonb_agg(x) from (
  select * from rows order by
    case p_sort when 'gains' then earned when 'ventes' then sales when 'visites' then visits when 'billets' then tickets end desc nulls last,
    created_date desc
  limit p_limit offset p_offset) x), '[]'::jsonb)) $$;

-- Fil d'activité : tout ce qui s'est passé, du plus récent au plus ancien.
create or replace function public.admin_activity(p_type text, p_before timestamptz, p_examples text[], p_limit int) returns jsonb
language sql stable security definer set search_path = ''
as $$
with ev as (select id, names, slug, created_by_id, created_date from public.events where not slug = any(p_examples)),
feed as (
  (select 'inscription' as type, created_date as at, coalesce(nullif(full_name, ''), email) as who, '' as detail, null::numeric as amount
    from public.profiles where role <> 'admin' and created_date < p_before and p_type in ('', 'inscription') order by 2 desc limit p_limit)
  union all
  (select 'evenement', ev.created_date, coalesce(nullif(p.full_name, ''), p.email, 'Organisateur'), ev.names, null
    from ev left join public.profiles p on p.id::text = ev.created_by_id where ev.created_date < p_before and p_type in ('', 'evenement') order by 2 desc limit p_limit)
  union all
  (select 'paiement', paid_at, coalesce(label, ''), case status when 'doublon' then 'Payé deux fois' else '' end, amount
    from private.payments where paid_at < p_before and p_type in ('', 'paiement') order by 2 desc limit p_limit)
  union all
  (select 'sortie', paid_at, kind, coalesce(label, ''), amount
    from private.payouts where paid_at < p_before and p_type in ('', 'sortie') order by 2 desc limit p_limit)
  union all
  (select 'demande', w.created_date, coalesce(nullif(p.full_name, ''), p.email, 'Organisateur'), '', w.amount
    from public.withdrawals w left join public.profiles p on p.id::text = w.host_id where w.created_date < p_before and p_type in ('', 'demande') order by 2 desc limit p_limit)
  union all
  (select 'reponse', r.created_date, trim(r.first_name || ' ' || coalesce(r.last_name, '')), ev.names, null
    from public.rsvps r join ev on ev.id = r.event_id where r.created_date < p_before and p_type in ('', 'reponse') order by 2 desc limit p_limit)
  union all
  (select 'entree', s.created_date, s.agent_name, ev.names || case when s.result = 'valide' then '' else ' · refusé' end, null
    from public.scans s join ev on ev.id = s.event_id where s.created_date < p_before and p_type in ('', 'entree') order by 2 desc limit p_limit)
)
select coalesce(jsonb_agg(x), '[]'::jsonb) from (select * from feed order by at desc limit p_limit) x $$;

-- Journal de caisse : chaque entrée et chaque sortie d'argent.
create or replace function public.admin_ledger(p_days int) returns jsonb
language sql stable security definer set search_path = ''
as $$
select coalesce(jsonb_agg(x), '[]'::jsonb) from (
  select m.*, coalesce(nullif(p.full_name, ''), p.email, '') as host, e.names as event from (
    select id, 'entree' as way, kind, paid_at, amount, earned, label, status, host_id, event_id from private.payments
    union all
    select id, 'sortie', kind, paid_at, amount, 0, label, 'paye', host_id, null from private.payouts
  ) m left join public.profiles p on p.id::text = m.host_id left join public.events e on e.id = m.event_id
  where m.paid_at >= now() - make_interval(days => p_days) order by m.paid_at desc limit 1000) x $$;

revoke all on function public.admin_report(int, text[]), public.admin_users(text, text, text, int, int),
  public.admin_events(text, text, text, text[], int, int), public.admin_activity(text, timestamptz, text[], int), public.admin_ledger(int)
  from public, anon, authenticated;
grant execute on function public.admin_report(int, text[]), public.admin_users(text, text, text, int, int),
  public.admin_events(text, text, text, text[], int, int), public.admin_activity(text, timestamptz, text[], int), public.admin_ledger(int)
  to service_role;

-- La suspension ne se lève pas depuis un navigateur, même par le propriétaire de la page.
create or replace function private.is_suspended() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and suspended) $$;
grant execute on function private.is_suspended() to authenticated;

create or replace function private.guard_suspension() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    if private.is_suspended() then raise exception 'Compte suspendu' using errcode = '42501'; end if;
    if tg_op = 'INSERT' then new.suspended := false; else new.suspended := old.suspended; end if;
  end if;
  return new;
end $$;
create trigger guard_suspension before insert or update on public.events for each row execute function private.guard_suspension();
