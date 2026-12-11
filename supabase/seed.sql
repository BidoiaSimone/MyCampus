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

-- Qualche news di esempio, scritte dal moderatore di prova: una di più giorni in un edificio,
-- una di un giorno solo e una senza luogo né data.
insert into public.news (campus_id, building_id, spot, title, description, starts_on, ends_on, created_by, created_at) values
  ('scientifico', 'beta', 'Library, ground floor', 'Library open until midnight (esempio)',
   'During the exam session the library stays open until 24:00, Monday to Friday. Bring your student card: after 20:00 you need it to get in.',
   current_date + 2, current_date + 6, '5eed0000-0000-4000-8000-00000000000a', now()),
  ('scientifico', 'zeta', null, 'Microwaves out of order (esempio)',
   'Maintenance on the Zeta microwaves: use the ones in Alfa for the day.',
   current_date + 1, null, '5eed0000-0000-4000-8000-00000000000a', now() - interval '1 day'),
  ('scientifico', null, null, 'New Wi-Fi sign-in (esempio)',
   'From Monday eduroam asks you to sign in again with your university account.',
   null, null, '5eed0000-0000-4000-8000-00000000000a', now() - interval '5 days');

-- Altri eventi di prova, pubblicati dal moderatore, per provare la pagina evento e lo slider
-- delle settimane: uno in corso adesso, uno senza ora di fine, alcuni nelle prossime settimane
-- e uno lontano (sotto "Later").
insert into public.events (campus_id, building_id, title, description, spot, starts_at, ends_at, is_published, created_by) values
  ('scientifico', 'beta', 'Coffee & study (esempio)', 'Study together in the library hall, coffee is on us for the first hour.', 'Library hall',
   now() - interval '30 minutes', now() + interval '1 hour 30 minutes', true, '5eed0000-0000-4000-8000-00000000000a'),
  ('scientifico', null, 'Campus tour for new students (esempio)', 'A walk around all the buildings: where the bars, study rooms and microwaves are. Meet at the main gate.', 'Main gate',
   date_trunc('day', now()) + interval '1 day 10 hours', null, true, '5eed0000-0000-4000-8000-00000000000a'),
  ('scientifico', 'residenza', 'Erasmus pizza night (esempio)', 'Bring something from your country, we bring the pizza.', 'Common room',
   date_trunc('day', now()) + interval '8 days 19 hours 30 minutes', date_trunc('day', now()) + interval '8 days 23 hours', true, '5eed0000-0000-4000-8000-00000000000a'),
  ('scientifico', 'epsilon', 'Career day (esempio)', 'Companies and research groups present internships and thesis projects. Bring your CV.', 'Ground floor',
   date_trunc('day', now()) + interval '15 days 9 hours', date_trunc('day', now()) + interval '15 days 17 hours', true, '5eed0000-0000-4000-8000-00000000000a'),
  ('scientifico', 'gamma', 'Christmas concert (esempio)', 'The university choir and orchestra. Free entry until seats run out.', 'Aula Magna',
   date_trunc('day', now()) + interval '17 days 20 hours 30 minutes', date_trunc('day', now()) + interval '17 days 22 hours', true, '5eed0000-0000-4000-8000-00000000000a'),
  ('scientifico', 'alfa', 'Spring welcome day (esempio)', 'Welcome for the students arriving in the second semester.', 'Atrium',
   date_trunc('day', now()) + interval '70 days 10 hours', date_trunc('day', now()) + interval '70 days 13 hours', true, '5eed0000-0000-4000-8000-00000000000a');

-- Altre news di prova: una di oggi, una già passata, una lunga di più giorni, una vecchia
-- (sotto "Earlier") e una a cavallo di due mesi.
insert into public.news (campus_id, building_id, spot, title, description, starts_on, ends_on, created_by, created_at) values
  ('scientifico', 'delta', null, 'Fire drill in Delta today (esempio)',
   'Around 11:00 the alarm will ring in Delta: leave the building with the staff and wait in the car park until they say you can go back in.',
   current_date, null, '5eed0000-0000-4000-8000-00000000000a', now() - interval '2 hours'),
  ('scientifico', 'alfa', 'Bar', 'Alfa bar closed (esempio)',
   'The Alfa bar was closed for cleaning. Coffee machines in Beta and Zeta were working as usual.',
   current_date - 3, null, '5eed0000-0000-4000-8000-00000000000a', now() - interval '6 days'),
  ('scientifico', null, null, 'Winter exam registration (esempio)',
   'Registration for the winter exam session is open on the university portal.' || chr(10) || chr(10) ||
   'Remember to fill in the course evaluation questionnaire first: without it the portal does not let you register. If you are an Erasmus student, check with the international office that the exam is in your learning agreement.',
   current_date, current_date + 10, '5eed0000-0000-4000-8000-00000000000a', now() - interval '3 hours'),
  ('scientifico', 'epsilon', 'North side', 'New bike racks next to Epsilon (esempio)',
   'There are 40 new covered bike racks on the north side of Epsilon. Please do not lock bikes to the railings any more.',
   null, null, '5eed0000-0000-4000-8000-00000000000a', now() - interval '12 days'),
  ('scientifico', 'eta', 'Ground floor', 'Christmas closure (esempio)',
   'Eta is closed over the holidays; the study rooms in Delta stay open with shorter hours.',
   date_trunc('month', current_date + interval '1 month')::date - 4, date_trunc('month', current_date + interval '1 month')::date + 3,
   '5eed0000-0000-4000-8000-00000000000a', now() - interval '1 day');
