-- Xéwlé encaisse les paiements mobiles, puis reverse les organisateurs.
alter table public.platform_settings add column orange_number text;

-- Commission figée au moment où le paiement est confirmé : un changement de formule ne touche jamais le passé.
alter table public.gifts add column fee numeric not null default 0 check (fee >= 0);
alter table public.tickets add column fee numeric not null default 0 check (fee >= 0);

alter table public.gifts drop constraint gifts_status_check;
alter table public.gifts add constraint gifts_status_check check (status in ('en_attente', 'recu', 'annule'));

-- Une seule demande de retrait en cours par organisateur, même si deux demandes partent au même instant.
create unique index withdrawals_one_pending on public.withdrawals (host_id) where status = 'en_attente';
