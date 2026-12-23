-- Tous les paiements en ligne passent par l'agrégateur (PayDunya ou PayTech).
alter table public.payment_providers add column master_key text;
alter table public.payment_providers add column api_token text;

alter table public.gifts drop constraint gifts_method_check;
alter table public.gifts add constraint gifts_method_check
  check (method in ('en_ligne', 'wave', 'orange_money', 'especes', 'autre'));
alter table public.tickets drop constraint tickets_method_check;
alter table public.tickets add constraint tickets_method_check
  check (method in ('en_ligne', 'wave', 'orange_money', 'especes', 'autre'));

-- Une ligne par page de paiement ouverte. « doublon » : argent reçu pour un achat déjà réglé, à rembourser.
create table public.checkouts (
  id text primary key,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id text,
  kind text not null check (kind in ('Gift', 'Ticket', 'PlanActivation', 'Test')),
  target_id text,
  provider text not null check (provider in ('paytech', 'paydunya')),
  mode text not null check (mode in ('test', 'live')),
  token text not null,
  url text not null,
  label text,
  amount numeric not null check (amount > 0),
  status text not null default 'ouvert' check (status in ('ouvert', 'paye', 'echoue', 'doublon')),
  paid_at timestamptz
);
create index on public.checkouts (target_id);
create index on public.checkouts (status, created_date);

alter table public.checkouts enable row level security;
revoke all on public.checkouts from anon, authenticated;
grant all on public.checkouts to service_role;
