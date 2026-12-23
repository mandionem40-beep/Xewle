-- Baptême : une couleur de page pour une fille, une pour un garçon.
alter table public.events drop constraint events_theme_check;
alter table public.events add constraint events_theme_check
  check (theme in ('elegant', 'doux', 'garcon', 'fille', 'festif', 'concert', 'ecole', 'sport', 'soiree', 'pro', 'solidaire', 'ramadan'));

-- Pages d'exemple : mariés en séance photo, bébés dans leur couverture.
update public.events
set cover_image = 'https://images.unsplash.com/photo-1551963474-cc9e699de3b4?auto=format&fit=crop&crop=faces&w=1400&q=80'
where slug = 'awa-et-kofi';

update public.events
set theme = 'garcon', cover_image = 'https://images.unsplash.com/photo-1611846060604-fa80519f0050?auto=format&fit=crop&w=1400&q=80'
where slug = 'exemple-bapteme';

insert into public.events (id, created_by_id, slug, kind, event_type, theme, title, names, tagline, story, cover_image, event_date,
  venue_name, venue_address, latitude, longitude, program, gallery, sponsors, dress_code, parking, fund_goal, fund_goal_label, rsvp_deadline)
select '6b2ad398bapteme0fille0000', created_by_id, 'exemple-bapteme-fille', kind, event_type, 'fille',
  'Baptême d''Aïcha', 'Baptême d''Aïcha', 'Une petite étoile vient d''agrandir la famille',
  E'Elle est arrivée à la tombée de la nuit, toute petite, et elle a déjà pris toute la place dans nos cœurs.\n\nNous avons la joie de vous convier à son ngenté. Nous lui donnerons son prénom entourés de nos deux familles, puis nous partagerons le laakh et le déjeuner.\n\nVenez avec vos prières et vos sourires : ce sont les plus beaux cadeaux.',
  'https://images.unsplash.com/photo-1673710632162-4607362419f6?auto=format&fit=crop&crop=top&w=1400&q=80',
  '2027-02-13T09:00', 'Maison des grands-parents', 'Grand Dakar, Dakar', 14.7065, -17.4580, program, gallery, sponsors,
  'Une touche de rose', 'Stationnement dans la rue', 150000, 'Premiers souvenirs et album photo', '2027-02-06'
from public.events where slug = 'exemple-bapteme'
on conflict do nothing;

insert into public.guest_messages (event_id, host_id, created_by_id, name, message)
select id, created_by_id, created_by_id, 'Tata Ndeye', 'Bienvenue petite Aïcha ! Que ta vie soit douce comme le miel.'
from public.events where slug = 'exemple-bapteme-fille';
