# Campus economico San Giobbe

Il secondo campus dell'app. Questa pagina dice cosa c'è già, cosa manca e come aggiungerlo,
con lo stesso metodo usato per il campus scientifico.

## Cosa c'è già

| Cosa | Dove |
|---|---|
| Il campus `san-giobbe` (nome e indirizzo), sceglibile da *Change campus* nel profilo | `supabase/migrations/20261211120000_san_giobbe_campus.sql` |
| L'edificio `bec` (Biblioteca di Area Economica, Cannaregio 810), senza pin né piani | stessa migrazione |
| La ricerca guidata mostra solo gli edifici e i luoghi del campus scelto nel profilo | `src/data/places.ts`, passi 2 e 3 |
| Test del database | `supabase/tests/database/09_san_giobbe.test.sql` |
| La mappa chiara e scura dalle sagome di OpenStreetMap, con il pin della BEC e colori provvisori | `supabase/storage/campus-maps/san-giobbe/`, `scripts/san-giobbe-map.py` (dati in `scripts/data/san-giobbe.osm`), migrazione `20261211140000_san_giobbe_map.sql` |

Cosa vede oggi chi sceglie San Giobbe: home con il nome del campus, la mappa (con il solo pin della BEC), ricerca guidata con *We haven't mapped this service in
any building yet.*, eventi del campus (vuoti finché non se ne propongono). Niente si rompe.

Prima di questa modifica la ricerca non guardava il campus: appena San Giobbe avesse avuto dei
luoghi, chi è allo scientifico li avrebbe visti mescolati ai suoi (passo 2 e *Show all*).

## Cosa sappiamo senza andare sul posto

Da usare come punto di partenza, **non** come dati da inserire: i nomi vanno ricopiati dai
cartelli (regola del progetto).

- **Aule**: negli orari ufficiali compaiono *Aula 5A*, *Aula 10A*, *Aula 10B*, *Aula 10C*
  (es. https://www.unive.it/data/insegnamento/723029/orario). Il numero suggerisce un gruppo
  di aule per edificio o per piano: da verificare.
- **Aula Magna Guido Cazzavillan**: sala ad anfiteatro da 340 posti, con accanto il
  *Campiello dei Lecci* (spazio coperto con tavoli e panche).
- **La Corte**: zona pranzo con cibo ESU e sala studio aperta a tutti (aperta a giugno 2024).
  Candidata per `cafeteria`, `lunch-room`, `study-room`, forse `microwave`.
- **BEC**: biblioteca su più piani, sala lettura al piano terra; si prenota il piano su
  EasyPlanning. Il sabato pomeriggio si entra dal cancello laterale del giardino.
- **Ex Mulini Passuello / Silos**: uffici e aule di ricerca e dottorato ai piani 5 e 6.
- **Residenza San Giobbe**: 229 posti, inaugurata nel 2021 (come `residenza` allo scientifico).
- **Come arrivarci**: ponte Valeria Solesin dalla stazione di Santa Lucia; fermate del vaporetto
  Tre Archi e Crea. Utile per un futuro percorso "stazione → campus".

Fonti: pagina sedi https://www.unive.it/pag/10150/, BEC https://www.unive.it/bec, cenni storici
https://www.unive.it/pag/fileadmin/user_upload/ateneo/spazi/schede-storiche/scheda_cenni_storici_sangiobbe_ita.pdf,
campus del Dipartimento di Economia https://unive.it/web/en/8029/our-campus.

## Checklist per il sopralluogo

1. **Edifici**: come si chiamano sui cartelli e all'ingresso (lettere? numeri? "Macello"?).
   Una foto della facciata per ognuno (`facciata.jpg`).
2. **Piani**: per ogni edificio il nome dei piani sui cartelli (es. `Alfa 0` o solo il numero).
3. **Luoghi**: per ogni piano, aule, aule studio, bagni, distributori, microonde, acqua, DAE,
   ascensori; all'aperto: rastrelliere, area fumatori, giardini. Nome esatto del cartello, codice
   sulla porta, una riga in inglese su come trovarlo.
4. **Pianta**: una pianta del campus da cui disegnare la mappa chiara e scura, come per lo scientifico.

## Come si aggiungono i dati (stesso metodo dello scientifico)

1. **Edifici e piani**: una migrazione `…_san_giobbe_buildings.sql` con gli `insert` in
   `public.buildings` (`campus_id = 'san-giobbe'`) e in `public.building_floors`. Gli id degli
   edifici sono unici su **tutti** i campus: `residenza` è già dello scientifico, quindi per
   San Giobbe serve un altro id (es. `residenza-san-giobbe`).
2. **Luoghi**: una migrazione per edificio, copiando l'intestazione di
   `20261209174300_epsilon_places.sql` (categorie e colonne sono le stesse); il piano si indica
   con `private.floor_id('<edificio>', '<nome del piano>')`.
3. **Mappa**: c'è già. I colori degli edifici sono provvisori: quelli veri si prendono dal
   cartello con la mappa del campus e si cambiano in `GROUP_COLORS` di `scripts/san-giobbe-map.py`
   (istruzioni in cima allo script), poi `bunx supabase seed buckets --linked`. I pin degli
   edifici (`map_x`, `map_y`, colori del testo uguali a quelli del contorno) vanno nella migrazione
   degli edifici, come in `20261201141000_scientifico_buildings.sql`.
4. **Foto**: `supabase/storage/building-photos/<id edificio>/facciata.jpg` e una migrazione con
   i `photo_path` (come `20261202180000_scientifico_building_photos.sql`).

Finché un edificio non ha pin, si raggiunge solo dalla ricerca guidata, non dalla mappa.
