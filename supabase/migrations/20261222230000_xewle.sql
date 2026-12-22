-- Xewlé : schéma complet.
-- Le site ne lit et n'écrit que depuis son serveur. Les règles d'accès (RLS) sont une seconde barrière :
-- même avec la clé publique, personne ne voit ni ne modifie les données d'un autre.

create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  role text not null default 'user' check (role in ('admin', 'user')),
  created_date timestamptz not null default now()
);

-- E-mails qui deviennent administrateurs, une fois l'adresse confirmée.
-- « previous_id » : ancien identifiant du propriétaire, dont les données importées sont rattachées au nouveau compte.
create table private.admin_emails (
  email text primary key check (email = lower(email)),
  previous_id text
);

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') $$;

create table public.events (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  slug text not null unique,
  kind text not null default 'faire_part' check (kind in ('faire_part', 'billetterie', 'soutien')),
  event_type text not null default 'mariage' check (event_type in ('mariage', 'bapteme', 'anniversaire', 'ceremonie', 'concert', 'match', 'kermesse', 'soiree', 'association', 'coaching', 'entrepreneuriat', 'autre', 'ndogou', 'conference', 'journee_culturelle', 'projet_ecole', 'action_association')),
  plan text not null default 'decouverte' check (plan in ('decouverte', 'pack', 'pro')),
  theme text not null default 'elegant' check (theme in ('elegant', 'doux', 'festif', 'concert', 'ecole', 'sport', 'soiree', 'pro', 'solidaire', 'ramadan')),
  palette jsonb,
  title text,
  names text not null,
  tagline text,
  story text,
  cover_image text,
  event_date text not null,
  venue_name text,
  venue_address text,
  map_link text,
  latitude numeric,
  longitude numeric,
  program jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  sponsors jsonb not null default '[]'::jsonb,
  dress_code text,
  accommodation text,
  parking text,
  gift_notes text,
  fund_goal numeric,
  fund_goal_label text,
  wave_number text,
  orange_number text,
  rsvp_deadline text,
  gifts_enabled boolean not null default true,
  fund_enabled boolean not null default true,
  countdown_enabled boolean not null default true,
  ticket_types jsonb not null default '[]'::jsonb,
  promo_codes jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  staff_emails jsonb not null default '[]'::jsonb,
  organizer_name text,
  needs jsonb not null default '[]'::jsonb
);
create index on public.events (created_by_id);

create table public.rsvps (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  first_name text not null,
  last_name text,
  phone text,
  status text not null default 'present' check (status in ('present', 'absent', 'en_attente')),
  guests numeric not null default 1,
  message text
);
create index on public.rsvps (event_id);
create index on public.rsvps (host_id);

create table public.gifts (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  sender_name text not null,
  amount numeric not null check (amount >= 0),
  currency text not null default 'FCFA',
  method text not null default 'wave' check (method in ('wave', 'orange_money', 'especes', 'autre')),
  reference text,
  message text,
  status text not null default 'en_attente' check (status in ('en_attente', 'recu')),
  collected_by text not null default 'organisateur' check (collected_by in ('organisateur', 'plateforme'))
);
create index on public.gifts (event_id);
create index on public.gifts (host_id);

create table public.tickets (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  ticket_type_id text,
  ticket_type_name text,
  price numeric check (price >= 0),
  currency text not null default 'FCFA',
  buyer_first_name text not null,
  buyer_last_name text,
  phone text,
  code text not null,
  code_key text not null unique,
  promo_code text,
  method text not null default 'wave' check (method in ('wave', 'orange_money', 'especes', 'autre')),
  reference text,
  status text not null default 'en_attente' check (status in ('en_attente', 'valide', 'utilise', 'annule')),
  used_at text,
  collected_by text not null default 'organisateur' check (collected_by in ('organisateur', 'plateforme'))
);
create index on public.tickets (event_id);
create index on public.tickets (host_id);

create table public.visits (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  source text
);
create index on public.visits (event_id);
create index on public.visits (host_id);

create table public.guest_messages (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  name text not null,
  message text not null
);
create index on public.guest_messages (event_id);
create index on public.guest_messages (host_id);

create table public.pledges (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  event_id text references public.events (id) on delete cascade not null,
  host_id text,
  need_id text not null,
  label text,
  unit text,
  quantity numeric not null check (quantity >= 0),
  name text not null,
  phone text,
  status text not null default 'promis' check (status in ('promis', 'recu', 'annule'))
);
create index on public.pledges (event_id);
create index on public.pledges (host_id);

create table public.withdrawals (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  host_id text not null,
  amount numeric not null check (amount >= 0),
  method text not null default 'wave' check (method in ('wave', 'orange_money')),
  phone text not null,
  status text not null default 'en_attente' check (status in ('en_attente', 'traite', 'refuse')),
  reference text,
  note text,
  processed_at text
);
create index on public.withdrawals (host_id);

create table public.plan_activations (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  host_id text not null,
  event_id text references public.events (id) on delete set null,
  plan text not null check (plan in ('pack', 'pro')),
  price numeric check (price >= 0),
  status text not null default 'en_attente' check (status in ('en_attente', 'active', 'refusee')),
  reference text,
  activated_at text,
  expires_at text
);
create index on public.plan_activations (event_id);
create index on public.plan_activations (host_id);

create table public.payment_providers (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  provider text not null unique check (provider in ('wave', 'orange_money', 'paytech', 'paydunya', 'saspay')),
  enabled boolean not null default false,
  mode text not null default 'test' check (mode in ('test', 'live')),
  public_key text,
  secret_key text,
  merchant_id text,
  api_url text,
  note text
);

create table public.platform_settings (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text default (auth.uid())::text,
  key text not null unique,
  commissions jsonb,
  pack_price numeric,
  pro_price numeric,
  payment_number text
);

-- Règles d'accès

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant all on public.profiles to service_role;
alter table public.events enable row level security;
revoke all on public.events from anon, authenticated;
grant all on public.events to service_role;
alter table public.rsvps enable row level security;
revoke all on public.rsvps from anon, authenticated;
grant all on public.rsvps to service_role;
alter table public.gifts enable row level security;
revoke all on public.gifts from anon, authenticated;
grant all on public.gifts to service_role;
alter table public.tickets enable row level security;
revoke all on public.tickets from anon, authenticated;
grant all on public.tickets to service_role;
alter table public.visits enable row level security;
revoke all on public.visits from anon, authenticated;
grant all on public.visits to service_role;
alter table public.guest_messages enable row level security;
revoke all on public.guest_messages from anon, authenticated;
grant all on public.guest_messages to service_role;
alter table public.pledges enable row level security;
revoke all on public.pledges from anon, authenticated;
grant all on public.pledges to service_role;
alter table public.withdrawals enable row level security;
revoke all on public.withdrawals from anon, authenticated;
grant all on public.withdrawals to service_role;
alter table public.plan_activations enable row level security;
revoke all on public.plan_activations from anon, authenticated;
grant all on public.plan_activations to service_role;
alter table public.payment_providers enable row level security;
revoke all on public.payment_providers from anon, authenticated;
grant all on public.payment_providers to service_role;
alter table public.platform_settings enable row level security;
revoke all on public.platform_settings from anon, authenticated;
grant all on public.platform_settings to service_role;

grant usage on schema private to authenticated, service_role;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated, service_role;

grant select on public.profiles to authenticated;
create policy "Lire son profil" on public.profiles for select to authenticated using (id = (select auth.uid()));

grant select, insert, update on public.events to authenticated;
create policy "Lire ses événements" on public.events for select to authenticated
  using (created_by_id = (select auth.uid())::text or (select private.is_admin()));
create policy "Créer ses événements" on public.events for insert to authenticated
  with check (created_by_id = (select auth.uid())::text);
create policy "Modifier ses événements" on public.events for update to authenticated
  using (created_by_id = (select auth.uid())::text or (select private.is_admin()))
  with check (created_by_id = (select auth.uid())::text or (select private.is_admin()));

grant select on public.rsvps to authenticated;
create policy "Lire ses données" on public.rsvps for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.gifts to authenticated;
create policy "Lire ses données" on public.gifts for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.tickets to authenticated;
create policy "Lire ses données" on public.tickets for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.visits to authenticated;
create policy "Lire ses données" on public.visits for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.guest_messages to authenticated;
create policy "Lire ses données" on public.guest_messages for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.pledges to authenticated;
create policy "Lire ses données" on public.pledges for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.withdrawals to authenticated;
create policy "Lire ses données" on public.withdrawals for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));
grant select on public.plan_activations to authenticated;
create policy "Lire ses données" on public.plan_activations for select to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));

grant delete on public.guest_messages to authenticated;
create policy "Retirer un message" on public.guest_messages for delete to authenticated
  using (host_id = (select auth.uid())::text or (select private.is_admin()));

-- payment_providers (clés de paiement) et platform_settings : aucune règle, donc réservés au serveur.

-- Comptes
create or replace function private.sync_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  admin private.admin_emails;
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, lower(coalesce(new.email, '')),
          left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 120))
  on conflict (id) do update set email = excluded.email;

  -- Jamais avant la confirmation de l'adresse : sinon il suffirait de s'inscrire avec l'e-mail d'un autre.
  if new.email_confirmed_at is not null then
    select * into admin from private.admin_emails where email = lower(new.email);
    if found then
      update public.profiles set role = 'admin' where id = new.id;
      if admin.previous_id is not null then
        update public.events set created_by_id = new.id::text where created_by_id = admin.previous_id;
        update public.rsvps set host_id = new.id::text where host_id = admin.previous_id;
        update public.gifts set host_id = new.id::text where host_id = admin.previous_id;
        update public.tickets set host_id = new.id::text where host_id = admin.previous_id;
        update public.visits set host_id = new.id::text where host_id = admin.previous_id;
        update public.guest_messages set host_id = new.id::text where host_id = admin.previous_id;
        update public.pledges set host_id = new.id::text where host_id = admin.previous_id;
        update public.withdrawals set host_id = new.id::text where host_id = admin.previous_id;
        update public.plan_activations set host_id = new.id::text where host_id = admin.previous_id;
        update private.admin_emails set previous_id = null where email = admin.email;
      end if;
    end if;
  end if;
  return new;
end $$;
revoke all on function private.sync_profile() from public;

create trigger xewle_sync_profile after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.sync_profile();

create or replace function private.touch() returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_date := now(); return new; end $$;
create trigger touch before update on public.events for each row execute function private.touch();
create trigger touch before update on public.rsvps for each row execute function private.touch();
create trigger touch before update on public.gifts for each row execute function private.touch();
create trigger touch before update on public.tickets for each row execute function private.touch();
create trigger touch before update on public.visits for each row execute function private.touch();
create trigger touch before update on public.guest_messages for each row execute function private.touch();
create trigger touch before update on public.pledges for each row execute function private.touch();
create trigger touch before update on public.withdrawals for each row execute function private.touch();
create trigger touch before update on public.plan_activations for each row execute function private.touch();
create trigger touch before update on public.payment_providers for each row execute function private.touch();
create trigger touch before update on public.platform_settings for each row execute function private.touch();

-- Totaux et regroupements, calculés par la base. Respecte les règles d'accès de la personne qui appelle.
create or replace function private.where_sql(filter jsonb) returns text
language plpgsql immutable set search_path = ''
as $$
declare
  parts text[] := '{}';
  key text; value jsonb; op text; operand jsonb; item jsonb; list text[];
begin
  for key, value in select * from jsonb_each(coalesce(filter, '{}'::jsonb)) loop
    if key = '$or' then
      list := '{}';
      for item in select * from jsonb_array_elements(value) loop list := list || private.where_sql(item); end loop;
      parts := parts || ('(' || array_to_string(list, ' or ') || ')');
    elsif jsonb_typeof(value) = 'object' then
      for op, operand in select * from jsonb_each(value) loop
        if op = '$in' then
          select array_agg(quote_literal(x)) into list from jsonb_array_elements_text(operand) x;
          parts := parts || case when list is null then 'false' else format('%I in (%s)', key, array_to_string(list, ',')) end;
        elsif op in ('$gt', '$gte', '$lt', '$lte', '$ne') then
          parts := parts || format('%I %s %L', key,
            case op when '$gt' then '>' when '$gte' then '>=' when '$lt' then '<' when '$lte' then '<=' else '<>' end,
            operand #>> '{}');
        else raise exception 'Opérateur inconnu : %', op;
        end if;
      end loop;
    elsif jsonb_typeof(value) = 'null' then parts := parts || format('%I is null', key);
    else parts := parts || format('%I = %L', key, value #>> '{}');
    end if;
  end loop;
  return case when cardinality(parts) = 0 then 'true' else '(' || array_to_string(parts, ' and ') || ')' end;
end $$;

create or replace function public.aggregate_rows(
  source text, filter jsonb default '{}', group_fields text[] default '{}', sum_fields text[] default '{}', day_field text default null
) returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  columns text[] := array['count(*) as count'];
  groups text[] := '{}';
  field text; result jsonb;
begin
  if source not in ('events','rsvps','gifts','tickets','visits','guest_messages','pledges','withdrawals','plan_activations') then
    raise exception 'Table inconnue';
  end if;
  foreach field in array group_fields loop
    columns := columns || format('%I', field); groups := groups || format('%I', field);
  end loop;
  if day_field is not null then
    columns := columns || format($f$to_char(%I at time zone 'UTC', 'YYYY-MM-DD') as %I$f$, day_field, day_field);
    groups := groups || format($f$to_char(%I at time zone 'UTC', 'YYYY-MM-DD')$f$, day_field);
  end if;
  foreach field in array sum_fields loop columns := columns || format('coalesce(sum(%I), 0) as %I', field, 'sum_' || field); end loop;
  execute format('select coalesce(jsonb_agg(to_jsonb(r)), ''[]''::jsonb) from (select %s from public.%I where %s %s limit 1000) r',
    array_to_string(columns, ', '), source, private.where_sql(filter),
    case when cardinality(groups) = 0 then '' else 'group by ' || array_to_string(groups, ', ') end) into result;
  return result;
end $$;
revoke all on function private.where_sql(jsonb), public.aggregate_rows(text, jsonb, text[], text[], text) from public, anon;
grant execute on function private.where_sql(jsonb), public.aggregate_rows(text, jsonb, text[], text[], text) to authenticated, service_role;

-- Photos : lecture publique, envoi réservé aux comptes connectés, chacun dans son dossier.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "Envoyer ses photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
