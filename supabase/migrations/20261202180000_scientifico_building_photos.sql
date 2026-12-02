-- MyCampus: le foto degli edifici del campus scientifico
-- I file stanno in supabase/storage/building-photos/<id edificio>/facciata.jpg e si caricano
-- nel bucket building-photos con `supabase seed buckets` (vedi [storage.buckets] in config.toml).
-- Epsilon ed Eta non hanno ancora una foto: l'app mostra "No image yet".

update public.buildings set photo_path = 'alfa/facciata.jpg'      where id = 'alfa';
update public.buildings set photo_path = 'beta/facciata.jpg'      where id = 'beta';
update public.buildings set photo_path = 'gamma/facciata.jpg'     where id = 'gamma';
update public.buildings set photo_path = 'delta/facciata.jpg'     where id = 'delta';
update public.buildings set photo_path = 'zeta/facciata.jpg'      where id = 'zeta';
update public.buildings set photo_path = 'residenza/facciata.jpg' where id = 'residenza';
