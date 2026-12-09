-- Dati di esempio caricati da `supabase db reset`.

-- Gli edifici veri del campus (con i pin della mappa) arrivano dalla migrazione
-- 20261201141000_scientifico_buildings.sql, non da qui. Piani e luoghi non ci sono ancora:
-- per provare la ricerca guidata in locale aggiungeteli qui, sugli edifici veri (alfa, beta…),
-- prima il piano in building_floors e poi il luogo.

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
