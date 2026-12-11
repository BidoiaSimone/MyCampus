# Rebuild pulito — evidenza

Ricostruzione da zero dell'ambiente, in un clone appena fatto del repository, con i comandi del README. Questo file riporta l'output reale (accorciato dove era lungo: restano gli esiti e il numero dei test). **Esito: non verde.** Il rebuild si ripete, ma `bun run check` e `bun run db:test` falliscono; il perché è sotto.

## Quando, cosa, dove

| | |
|---|---|
| Data e ora | 2026-12-11, dalle 23:15 alle 23:19 (CET) |
| Commit | `0238db560edb35f2afb3a3f5b3b6534b2860a560` (branch `chore/ci`, che parte da `main` = `41c4dae`) |
| Clone | `git clone --branch chore/ci <repo> .clean-rebuild`: nessun `node_modules`, nessun `.env.local`, nessun `supabase/.temp` |
| macOS | 26.7.3 (25G342), arm64 |
| Node | v24.22.1 |
| Bun | 1.4.5 (`packageManager` dice `bun@1.4.2`: vedi *Differenze note*) |
| Supabase CLI | 2.122.1 (quella di `bun.lock`) |
| Docker | client 29.10.0, server 29.9.2 (Docker Desktop) |

Prima di cominciare: dump dei dati del database locale fuori dal repository (`bunx supabase db dump --local --data-only`), poi `bun run db:stop` nel repository principale. Il clone ha lo stesso `project_id = "mycampus"`, quindi usa gli stessi container e lo stesso volume del database locale.

## 1. `bun install --frozen-lockfile` — OK

```
1058 packages installed [2.48s]

Blocked 1 postinstall. Run `bun pm untrusted` for details.
```

Il postinstall bloccato è `@parcel/watcher@2.6.0` (`node scripts/build-from-source.js`), non dichiarato in `trustedDependencies`. Non ha impedito i passi successivi.

## 2. `bun run check` — FALLISCE (lint)

`check` si ferma al primo errore, quindi i tre passi sono stati lanciati anche uno per uno.

**`bun run lint` — 6 errori**

```
src/components/draggable-surface.tsx
  112:7   error  Error: This value cannot be modified
  113:7   error  Error: This value cannot be modified
  126:7   error  Error: This value cannot be modified
  127:7   error  Error: This value cannot be modified
  183:15  error  Error: This value cannot be modified
  184:15  error  Error: This value cannot be modified
  (react-hooks/immutability: assegnazioni a x.value / y.value)
✖ 6 problems (6 errors, 0 warnings)
error: script "lint" exited with code 1
```

Lo stesso lint nel repository principale, con i suoi `node_modules`, dà gli stessi 6 errori: è il codice di `main`, non l'ambiente. Il file è arrivato con la PR #32 (`ba53108`).

**`bun run typecheck` — 6 errori**

```
src/components/zoomable-map.tsx(25,3): error TS2305: Module '"@/utils/map-layout"' has no exported member 'MIN_SCALE'.
src/components/zoomable-map.tsx(27,3): error TS2305: Module '"@/utils/map-layout"' has no exported member 'zoomAround'.
src/components/zoomable-map.tsx(106,9): error TS2554: Expected 3 arguments, but got 4.
src/components/zoomable-map.tsx(116,42): error TS2554: Expected 2 arguments, but got 3.
src/components/zoomable-map.tsx(129,92): error TS2554: Expected 3 arguments, but got 4.
src/components/zoomable-map.tsx(161,46): error TS2322: ... Property 'zoom' does not exist on type 'IntrinsicAttributes & MapCanvasProps'.
```

`zoomable-map.tsx` non è importato da nessun file. `MIN_SCALE` e `zoomAround` sono stati tolti da `src/utils/map-layout.ts` nel commit `4df171c` (2026-12-07): da allora `tsc --noEmit` su `main` fallisce.

**`bun run test` — OK**

```
Test Suites: 23 passed, 23 total
Tests:       139 passed, 139 total
Snapshots:   0 total
Time:        2.905 s
```

## 3. `bun run db:start` — OK

Ha scaricato le immagini che mancavano (tra cui `postgres:17.11.0.006` e `storage-api:v1.84.19`) e ha avviato 12 container (`supabase status`: API su `http://127.0.0.1:54321`, DB su `127.0.0.1:54322`). Ha riusato il volume esistente (`Starting database from backup...`).

## 4. `bun run db:reset` — OK

```
Resetting local database...
Recreating database...
Initialising schema...
Seeding globals from roles.sql...
Applying migration 20261012130509_init_schema.sql...
... (30 migrazioni in tutto, in ordine)
Applying migration 20261211180000_floor_plans.sql...
Applying migration 20261211190000_floor_plan_images.sql...
Seeding data from supabase/seed.sql...
Restarting containers...
Updating Storage bucket: campus-maps
Updating Storage bucket: building-photos
Updating Storage bucket: floor-plans
Uploading: ... (24 file)
Finished supabase db reset on branch chore/ci.
```

Ultima migrazione applicata, cioè la versione del database: **`20261211190000_floor_plan_images`**.

## 5. `bun run db:test` — FALLISCE (3 asserzioni su 113)

```
01_profiles_and_access.test.sql ...... ok
02_places_and_verification.test.sql .. ok
03_routes_and_events.test.sql ........ ok
04_profile_campus.test.sql ........... ok
05_campus_maps.test.sql .............. ok
06_building_photos.test.sql .......... ok
07_event_proposals.test.sql .......... ok
08_moderator_review.test.sql ......... ok
09_news.test.sql .....................
# Failed test 10: "uno studente legge le news"
#     Results differ beginning at row 1:
#         have: (10)
#         want: (2)
# Looks like you failed 1 test of 15
10_san_giobbe.test.sql ............... ok
11_zattere.test.sql ..................
# Failed test 3: "CFZ ha piano terra e primo piano"
#         ERROR: cannot compare dissimilar column types smallint and integer at record column 1
# Failed test 4: "Tesa 3 è su tutti e due i piani, e floor segue il piano"
#         ERROR: cannot compare dissimilar column types smallint and integer at record column 1
# Looks like you failed 2 tests of 5

Files=11, Tests=113
Result: FAIL
```

- `09_news`, test 10: il test inserisce 2 news e si aspetta di vederne 2, ma il seed ne contiene già 8 (`select count(*) from public.news` = 8 dopo il reset). Il test è stato scritto quando la tabella era vuota.
- `11_zattere`, test 3 e 4: `building_floors.level` e `places.floor` sono `smallint`, l'atteso `array[0, 1]` è `int[]`.

## 6. `bun run db:stop` — OK

```
{"project_id_filter":"mycampus","backup":true,"message":"Stopped supabase local development setup."}
```

## Prova aggiuntiva: i servizi della CI

Tra il passo 5 e il 6, con lo stesso clone: `supabase stop`, poi lo stesso avvio del job `database` in `.github/workflows/ci.yml`:

```
supabase start -x studio,postgres-meta,mailpit,imgproxy,edge-runtime,logflare,vector,supavisor
```

Container avviati: 6 (`db`, `auth`, `rest`, `kong`, `realtime`, `storage`). `bun run db:reset` è finito con `Finished supabase db reset`, compreso il caricamento dei bucket. `bun run db:test` ha dato lo stesso esito (`Files=11, Tests=113`, falliscono `09_news` 10 e `11_zattere` 3–4). Escludere quei servizi non cambia il risultato dei test.

## Dopo il rebuild: il branch `fix/check-verde`

Branch locale che parte da `main` (`41c4dae`), con tre commit: `set()` al posto di `.value =` in `draggable-surface.tsx`, rimozione di `zoomable-map.tsx` e `::int` nelle due query di `11_zattere`. Provato nello stesso clone, al commit `c4dc76a`, verso le 23:22:

- `bun run check`: lint e tipi senza errori; `Test Suites: 23 passed`, `Tests: 139 passed`.
- `supabase start -x …` (come la CI), `bun run db:reset` OK, `bun run db:test`: `Files=11, Tests=113`, **fallisce solo `09_news` test 10** (`have: (10) want: (2)`). Quel test va deciso da chi segue il database: contare solo le news inserite dal test, o aggiornare l'atteso al seed.

## Differenze note tra gli ambienti

- **Bun:** in locale 1.4.5, `packageManager` dice 1.4.2 (la CI usa 1.4.2). Il rebuild è stato fatto con 1.4.5.
- **Immagini Supabase:** nel repository principale `supabase/.temp/` (non versionata, scritta da `supabase link` il 2026-12-11 alle 12:28) fissa le versioni del progetto in cloud: postgres `17.12.0.002`, postgrest `v17.1`, gotrue `v2.199.0`, storage `v1.100.1`. Il clone, senza `.temp/`, usa le versioni predefinite della CLI 2.122.1 (postgres `17.11.0.006`, postgrest `v16.5`, gotrue `v2.197.0`, storage `v1.84.19`), come farà la CI. Dopo il rebuild, `bun run db:start` nel repository principale è fallito: `failed to pull docker image from all registries: public.ecr.aws/supabase/postgrest:v17.1 ... not found`.
