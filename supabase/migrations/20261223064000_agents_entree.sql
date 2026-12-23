-- Agents d'entrée : un lien personnel par agent, sans compte, et le journal de chaque contrôle.
create table public.gate_agents (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  event_id text not null references public.events (id) on delete cascade,
  host_id text not null,
  name text not null check (length(name) between 1 and 60),
  phone text,
  token text not null unique check (length(token) = 32),
  active boolean not null default true
);
create index on public.gate_agents (event_id);

create table public.scans (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  created_date timestamptz not null default now(),
  event_id text not null references public.events (id) on delete cascade,
  agent_id text not null,
  agent_name text not null,
  result text not null check (result in ('valide', 'deja_utilise', 'a_payer', 'annule', 'expire', 'introuvable', 'autre_evenement')),
  code text not null,
  ticket_id text,
  holder text
);
create index on public.scans (event_id, agent_id);
create index on public.scans (ticket_id);

-- Bilan par agent. Un billet refusé présenté trois fois compte pour un seul refus.
create view public.gate_tally with (security_invoker = true) as
  select event_id, agent_id, agent_name, result = 'valide' as accepted,
    count(distinct code)::int as tickets, max(created_date) as last_scan
  from public.scans group by event_id, agent_id, agent_name, result = 'valide';

alter table public.gate_agents enable row level security;
alter table public.scans enable row level security;
revoke all on public.gate_agents, public.scans, public.gate_tally from anon, authenticated;
grant all on public.gate_agents, public.scans to service_role;
grant select on public.gate_tally to service_role;
