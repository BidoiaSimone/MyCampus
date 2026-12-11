-- MyCampus: la mappa del campus San Giobbe
-- I PNG stanno in supabase/storage/campus-maps/san-giobbe/ e si caricano nel bucket con
-- `bunx supabase seed buckets --linked`. Sono generati da scripts/san-giobbe-map.py con le sagome
-- vere degli edifici di OpenStreetMap (scripts/data/san-giobbe.osm, licenza ODbL: la mappa riporta
-- "© OpenStreetMap contributors"). Stessa dimensione e stile della mappa dello scientifico.
--
-- Orientamento: il campus è una striscia da sud-ovest a nord-est, girata in verticale con il
-- nord-est in alto: in alto il Canale di Cannaregio e la Fondamenta San Giobbe, a sinistra la
-- laguna, in basso la residenza e la BEC, con il Ponte Valeria Solesin verso la stazione.
--
-- I colori sono provvisori (azzurro il campus, rosa la BEC, viola la residenza): quelli veri si
-- prendono dal cartello del campus e si cambiano in GROUP_COLORS dello script.
--
-- Un solo pin per ora, la BEC ("Biblioteca di Economia" su OpenStreetMap). La posizione la
-- stampa lo script. Gli altri edifici non hanno ancora un nome dai cartelli: i loro pin arrivano
-- con la migrazione degli edifici.

update public.campuses set
  map_light_path = 'san-giobbe/light.png',
  map_dark_path  = 'san-giobbe/dark.png',
  map_width      = 1440,
  map_height     = 2560
where id = 'san-giobbe';

update public.buildings set
  map_x           = 0.8757,
  map_y           = 0.7670,
  map_color_light = '#E7124D',
  map_color_dark  = '#FF8AC4'
where id = 'bec';
