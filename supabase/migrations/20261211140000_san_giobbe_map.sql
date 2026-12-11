-- MyCampus: la mappa del campus San Giobbe
-- I PNG stanno in supabase/storage/campus-maps/san-giobbe/ e si caricano nel bucket con
-- `bunx supabase seed buckets --linked`. Sono generati da scripts/san-giobbe-map.py, ricalcando
-- la piantina del campus (la stessa dei cartelli dell'evento Assintel 2024): stessa dimensione e
-- stile della mappa dello scientifico.
--
-- I colori degli edifici sono provvisori: vanno presi dal cartello con la mappa del campus,
-- e si cambiano nello script (GROUP_COLORS) senza toccare questa migrazione.
--
-- Orientamento: come la piantina, con la stazione (Ponte Solesin) in alto, cioè il sud-ovest in
-- alto. La laguna è a destra (lato nord-ovest del campus), il Canale di Cannaregio in basso,
-- lungo la Fondamenta San Giobbe. Verificato sulla vista satellitare.
--
-- Un solo pin per ora, la BEC: è il complesso accanto a Ponte Solesin dalla parte opposta alla
-- laguna, dove la vista satellitare mostra "Biblioteca Area Economica (BEC)". Gli altri edifici
-- non hanno ancora un nome dai cartelli: i loro pin arrivano con la migrazione degli edifici.
-- Manca anche la residenza (Joivy Campus San Giobbe, la punta sulla laguna vicino al ponte):
-- la piantina la lascia vuota e serve la sua pianta per disegnarla.

update public.campuses set
  map_light_path = 'san-giobbe/light.png',
  map_dark_path  = 'san-giobbe/dark.png',
  map_width      = 1440,
  map_height     = 2560
where id = 'san-giobbe';

update public.buildings set
  map_x           = 0.2982,
  map_y           = 0.1886,
  map_color_light = '#E7124D',
  map_color_dark  = '#FF8AC4'
where id = 'bec';
