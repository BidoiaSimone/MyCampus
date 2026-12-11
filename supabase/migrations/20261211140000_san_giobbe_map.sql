-- MyCampus: la mappa del campus San Giobbe
-- I PNG stanno in supabase/storage/campus-maps/san-giobbe/ e si caricano nel bucket con
-- `bunx supabase seed buckets --linked`. Sono generati da scripts/san-giobbe-map.py, ricalcando
-- la piantina del campus (la stessa dei cartelli dell'evento Assintel 2024): stessa dimensione e
-- stile della mappa dello scientifico.
--
-- I colori degli edifici sono provvisori: vanno presi dal cartello con la mappa del campus,
-- e si cambiano nello script (GROUP_COLORS) senza toccare questa migrazione.
--
-- Niente pin per ora: non si sa ancora come si chiamano gli edifici sui cartelli, né quale
-- blocco è la BEC. I pin (map_x, map_y, colori) si aggiungono con gli edifici, in una
-- migrazione successiva. Fino ad allora la mappa si vede, ma senza pin da toccare.

update public.campuses set
  map_light_path = 'san-giobbe/light.png',
  map_dark_path  = 'san-giobbe/dark.png',
  map_width      = 1440,
  map_height     = 2560
where id = 'san-giobbe';
