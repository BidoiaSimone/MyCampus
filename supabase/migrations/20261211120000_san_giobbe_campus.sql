-- MyCampus: il secondo campus, il Campus economico San Giobbe
-- Dati reali, non di esempio: stanno in una migrazione (come il campus scientifico) così arrivano
-- anche in cloud con `supabase db push`. Indirizzi dalla pagina delle sedi di unive.it
-- (https://www.unive.it/pag/10150/) e da quella della BEC (https://www.unive.it/bec).
--
-- Qui c'è solo quello che è certo senza andare sul posto:
--   - il campus, che compare subito nella lista "Change campus" del profilo;
--   - la Biblioteca di Area Economica (BEC), che ha un suo indirizzo (Cannaregio 810).
-- Gli altri edifici, i piani e i luoghi arrivano dopo il sopralluogo, con i nomi esatti dei
-- cartelli, in migrazioni a parte (una per edificio, come Zeta, Alfa ed Epsilon).
-- Checklist e appunti in docs/san-giobbe.md.
--
-- La mappa non c'è ancora: map_light_path, map_width e map_height restano vuoti (il vincolo
-- campuses_map_complete lo permette) e l'app mostra "There's no map for this campus yet.".
-- Per lo stesso motivo la BEC non ha pin (map_x, map_y): si aggiungono insieme alla pianta.

insert into public.campuses (id, name, address) values
  ('san-giobbe', 'Campus economico San Giobbe', 'Cannaregio 873, Fondamenta San Giobbe, 30121 Venezia');

insert into public.buildings (id, campus_id, name, address, map_label) values
  ('bec', 'san-giobbe', 'Biblioteca di Area Economica', 'Cannaregio 810, 30121 Venezia', 'BEC');
