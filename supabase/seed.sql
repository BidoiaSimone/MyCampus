-- Dati di esempio caricati da `supabase db reset`.

-- Gli edifici veri del campus (con i pin della mappa) arrivano dalla migrazione
-- 20261201141000_scientifico_buildings.sql, non da qui, e così i loro piani
-- (20261202170800_buildings_floors.sql). Per provare la ricerca guidata in locale aggiungete
-- qui i luoghi, sugli edifici veri (alfa, beta…), indicando il piano con floor_id.

-- Un evento di esempio tra una settimana, già pubblicato, per vedere la home piena.
-- Senza edificio: riguarda tutto il campus.
insert into public.events (campus_id, title, description, starts_at, ends_at, is_published) values
  ('scientifico', 'Welcome day (esempio)', 'Incontro di benvenuto per gli studenti appena arrivati.',
   date_trunc('hour', now()) + interval '7 days', date_trunc('hour', now()) + interval '7 days 2 hours', true);

-- Qualche evento pubblicato nei prossimi giorni, negli edifici veri, per vedere la scheda nella
-- home e l'agenda della pagina Eventi. Gli orari partono da adesso, così restano sempre futuri.
insert into public.events (campus_id, building_id, title, description, spot, starts_at, ends_at, is_published) values
  ('scientifico', 'alfa', 'Erasmus info session (esempio)', 'Esami, crediti e learning agreement: porta le tue domande.', 'Room A1',
   date_trunc('hour', now()) + interval '3 hours', date_trunc('hour', now()) + interval '4 hours 30 minutes', true),
  ('scientifico', 'zeta', 'Board games night (esempio)', 'I giochi ci sono, basta venire.', 'Atrium',
   date_trunc('day', now()) + interval '1 day 18 hours', date_trunc('day', now()) + interval '1 day 21 hours', true),
  ('scientifico', 'delta', 'Calculus study group (esempio)', 'Esercizi delle ultime due lezioni, in piccoli gruppi.', 'Study room',
   date_trunc('day', now()) + interval '2 days 10 hours', date_trunc('day', now()) + interval '2 days 12 hours', true);

-- Account di prova, SOLO per il database locale (il seed non va mai sul progetto in cloud).
-- Si entra dall'app con queste email e password:
--   moderatore@mycampus.test  /  mycampus-moderatore   (moderatore: vede lo scudo "To review")
--   studente@mycampus.test    /  mycampus-studente     (studente: propone eventi)
--   team@mycampus.test        /  mycampus-team         (admin: chi inserisce i luoghi nuovi)
-- Tutti hanno già scelto il campus scientifico.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token)
select '00000000-0000-0000-0000-000000000000', a.id, 'authenticated', 'authenticated', a.email,
  extensions.crypt(a.password, extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('display_name', a.name), now(), now(),
  '', '', '', ''
from (values
  ('5eed0000-0000-4000-8000-00000000000a'::uuid, 'moderatore@mycampus.test', 'mycampus-moderatore', 'Marco Moderatore'),
  ('5eed0000-0000-4000-8000-00000000000b'::uuid, 'studente@mycampus.test', 'mycampus-studente', 'Giulia Studente'),
  ('5eed0000-0000-4000-8000-00000000000c'::uuid, 'team@mycampus.test', 'mycampus-team', 'Team MyCampus')
) as a (id, email, password, name);

insert into auth.identities (user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select u.id, u.id::text, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u
where u.email like '%@mycampus.test';

-- Il trigger on_auth_user_created ha già creato i profili: qui solo ruolo e campus.
update public.profiles set campus_id = 'scientifico'
where id in ('5eed0000-0000-4000-8000-00000000000a', '5eed0000-0000-4000-8000-00000000000b', '5eed0000-0000-4000-8000-00000000000c');
update public.profiles set role = 'moderator' where id = '5eed0000-0000-4000-8000-00000000000a';
update public.profiles set role = 'admin' where id = '5eed0000-0000-4000-8000-00000000000c';

-- Da revisionare: due eventi proposti dallo studente...
insert into public.events (campus_id, building_id, title, description, spot, starts_at, ends_at, is_published, created_by) values
  ('scientifico', 'gamma', 'Python crash course (esempio)', 'Porta il portatile, si parte da zero.', 'Lab 2',
   date_trunc('day', now()) + interval '3 days 14 hours', date_trunc('day', now()) + interval '3 days 16 hours', false,
   '5eed0000-0000-4000-8000-00000000000b'),
  ('scientifico', 'residenza', 'Photo walk around campus (esempio)', 'Va bene qualsiasi macchina fotografica o telefono.', 'Entrance',
   date_trunc('day', now()) + interval '5 days 10 hours', date_trunc('day', now()) + interval '5 days 12 hours', false,
   '5eed0000-0000-4000-8000-00000000000b');

-- ...e cinque luoghi nuovi, da controllare di persona. L'ultimo l'ha inserito il moderatore
-- stesso: non può verificarlo lui (quattro occhi), serve un altro moderatore.
-- Il piano si indica per nome con private.floor_id (20261209174000_place_helpers.sql): se il
-- nome è sbagliato il reset si ferma con un errore. on conflict: se uno di questi luoghi esiste
-- già davvero (stesso piano e stesso nome, da una migrazione), l'esempio si salta.
insert into public.places (category_id, building_id, name, room_code, floor_id, description, entered_by) values
  ('microwave', 'zeta', 'Microwave', null, private.floor_id('zeta', 'Zeta A'), 'Next to the vending machines by the main entrance.', '5eed0000-0000-4000-8000-00000000000c'),
  ('study-room', 'delta', 'Study room 1.3', '1.3', private.floor_id('delta', 'Delta AULE 1'), 'Quiet room, about 24 seats.', '5eed0000-0000-4000-8000-00000000000c'),
  ('smoking', 'beta', 'Smoking area', null, null, 'Outside, north side, past the bike racks.', '5eed0000-0000-4000-8000-00000000000c'),
  ('vending', 'alfa', 'Vending machines', null, private.floor_id('alfa', 'Alfa 0'), 'In the hall, left of the stairs.', '5eed0000-0000-4000-8000-00000000000c'),
  ('water-dispenser', 'eta', 'Water dispenser', null, private.floor_id('eta', 'Eta 0'), 'By the lifts.', '5eed0000-0000-4000-8000-00000000000a')
on conflict do nothing;
