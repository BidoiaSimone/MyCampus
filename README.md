# MyCampus

La guida del campus pensata per chi arriva per la prima volta: dove si trova un'aula, dove scaldare il pranzo, dove sono i distributori, il bar, l'area fumatori.

Il primo comportamento è una **ricerca guidata**: scegli cosa ti serve → scegli l'edificio → trovi il luogo.

La **home** sta in una schermata sola, senza scorrere. In alto ci sono l'icona dell'app, il campus scelto nel profilo e l'avatar. Al centro c'è la mappa del campus: toccandola si apre la mappa grande, con i pin degli edifici. In basso, dove arriva il pollice, ci sono le 4 scorciatoie (aula, aula studio, microonde, bar) e la barra gialla che apre la ricerca guidata.

## Stack

| Livello | Tecnologia |
|---|---|
| App | Expo SDK 58 (React Native) + TypeScript + Expo Router |
| Interfaccia | [PanelUI](https://panelui.dev/docs/components) (Uniwind / Tailwind 4); mappa a immagine con Gesture Handler + Reanimated ([ADR 0005](docs/adr/0005-mappa-a-immagine.md)) |
| Backend | Supabase (API automatiche, Auth, Storage) |
| Database | PostgreSQL + PostGIS |
| Package manager | Bun |
| Test | Jest (`jest-expo`) + React Native Testing Library |
| CI | GitHub Actions: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) (vedi [Come lavoriamo](#come-lavoriamo)) |
| Build e rilascio | EAS Build + EAS Update: **pianificati** ([ADR 0001](docs/adr/0001-stack-tecnologico.md)), non ancora configurati (nel repository non c'è `eas.json`) |

Le motivazioni sono in [`docs/adr/`](docs/adr/).

## Prerequisiti

- [Bun](https://bun.sh) (la versione è fissata in `package.json` → `packageManager`; la CI usa la stessa)
- Node.js 24 LTS (la versione è in `.nvmrc`: con nvm basta `nvm use`): Expo lo richiede per alcuni comandi
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) avviato: serve per Supabase in locale
- Sul telefono: **Expo Go** basta. Una [development build](#development-build) serve solo se aggiungete librerie con codice nativo che Expo Go non include.

## Primo avvio

```bash
bun install            # dipendenze (non usare npm: il lockfile è bun.lock)
bun run db:start       # avvia Supabase in Docker, applica migrazioni e dati di esempio
cp .env.example .env.local
```

`bun run db:start` stampa l'**API URL** e la chiave **Publishable** (nelle versioni meno recenti della CLI si chiama *anon key*): copiale in `.env.local`. Attenzione: `.env.example` contiene l'URL del progetto in **cloud**; per lavorare sul database locale va sostituito con l'API URL stampato da `db:start` (vedi [Il database: in locale e in cloud](#il-database-in-locale-e-in-cloud)).

> **Telefono fisico:** `127.0.0.1` per il telefono è il telefono stesso. In `.env.local` usa l'IP del tuo computer nella rete Wi-Fi (es. `http://192.168.1.20:54321`), con telefono e computer sulla stessa rete.

```bash
bun run start          # avvia Metro: scansiona il QR code con la development build (o con Expo Go)
```

Dopo modifiche a `metro.config.js` o `src/global.css` riavviate Metro pulendo la cache: `bun run start --clear`.

### Development build

Serve una volta sola (e di nuovo quando si aggiunge una libreria con codice nativo):

```bash
bun expo run:android   # serve Android Studio; oppure
bun expo run:ios       # serve un Mac con Xcode
```

In alternativa la build si può fare in cloud con EAS: `bunx eas-cli build --profile development`. EAS non è ancora configurato: il primo `bunx eas-cli build:configure` crea `eas.json`, che va aggiunto con una pull request.

La dashboard locale di Supabase (Studio) è su http://127.0.0.1:54323.

## Comandi

| Comando | Cosa fa |
|---|---|
| `bun run start` | Avvia l'app in sviluppo |
| `bun run check` | Lint + controllo dei tipi + test (lo stesso controllo del job `check` della CI) |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run test` | Jest |
| `bun run db:start` / `db:stop` | Avvia / ferma Supabase in locale |
| `bun run db:reset` | Ricrea il database da zero: migrazioni + `supabase/seed.sql` |
| `bun run db:test` | Test del database (pgTAP) in `supabase/tests/database/` |
| `bun run db:types` | Genera `src/data/database.types.ts` dallo schema del **progetto in cloud** (`--project-id`; serve `bunx supabase login`): le migrazioni non ancora portate in cloud non ci sono |
| `bun expo install <pacchetto>` | Installa una libreria nella versione compatibile con l'SDK |

## Struttura

```
src/
  app/                      solo route (ogni file è una schermata)
    _layout.tsx             sessione e route protette: (app) con l'accesso, (auth) senza
    (auth)/onboarding.tsx   presentazione dell'app (solo la prima volta)
    (auth)/welcome.tsx      scelta: registrati / accedi
    (auth)/sign-in.tsx      accesso con email e password
    (auth)/sign-up.tsx      registrazione
    (app)/index.tsx         home: campus, mappa, scorciatoie e ricerca in basso (senza campus: invito a sceglierlo)
    (app)/map.tsx           mappa grande del campus: zoom, spostamento, pin degli edifici
    (app)/building/[id]/index.tsx          un edificio (dal suo pin): foto, piani e luoghi
    (app)/building/[id]/floors.tsx         tutti i piani dell'edificio ("See all floors")
    (app)/building/[id]/places.tsx         tutti i luoghi dell'edificio ("See all places")
    (app)/building/[id]/floor/[floorId].tsx un piano, con la sua piantina
    (app)/floor-plan.tsx    piantina a schermo intero
    (app)/profile.tsx       profilo: nome, email, ruolo, campus, uscita
    (app)/change-campus.tsx cambio del campus
    (app)/sign-out.tsx      conferma dell'uscita
    (app)/delete.tsx        conferma di una cancellazione
    (app)/search/index.tsx  ricerca guidata, passo 1: cosa ti serve?
    (app)/search/[category]/index.tsx      passo 2: quale edificio? (le scorciatoie partono da qui)
    (app)/search/[category]/[building].tsx passo 3: quale luogo?
    (app)/place/[id].tsx    scheda del luogo
    (app)/events/           agenda degli eventi, pagina di un evento, proposta di un evento
    (app)/news/             news del campus, pagina di una news, nuova news
    (app)/review/           "To review": approvazione di luoghi ed eventi (solo moderatori e admin)
  components/               UI riutilizzabile (con i test accanto)
  data/                     query a Supabase e tipi
  hooks/                    hook riutilizzabili
  lib/supabase.ts           client Supabase
  lib/fonts.ts              i file di Sora caricati all'avvio
  utils/                    funzioni pure (con i test accanto)
  theme.ts                  colori, spaziature, font (Sora)
  global.css                gli stessi colori per i componenti PanelUI (tenerli allineati)
supabase/
  migrations/               schema del database, versionato
  seed.sql                  dati di esempio per lo sviluppo
  storage/campus-maps/      le piante dei campus, caricate nel bucket campus-maps
  storage/building-photos/  le foto degli edifici, caricate nel bucket building-photos
  storage/floor-plans/      le piantine dei piani, caricate nel bucket floor-plans
  tests/database/           test del database: permessi e regole (pgTAP)
scripts/                    script Python che disegnano la mappa di San Giobbe e le piantine
.github/workflows/ci.yml    la CI: job check (lint, tipi, test) e job database (migrazioni + pgTAP)
docs/adr/                   decisioni architetturali
docs/deliverables/          i documenti consegnati per le checkpoint
assets/fonts/               Sora, il font dell'app e del logo (licenza OFL)
```

## Modificare il database

Lo schema cambia **solo** tramite migrazioni, mai a mano sul database condiviso.

```bash
bunx supabase migration new nome_modifica   # crea supabase/migrations/<timestamp>_nome_modifica.sql
# scrivi l'SQL nel file, poi:
bun run db:reset                            # verifica che tutto si applichi da zero
```

Ogni tabella nuova ha bisogno di Row Level Security e di policy esplicite. Lo schema segue sempre lo stesso ordine: tabella → `revoke all` ad `anon` e `authenticated` → `grant` del minimo → policy. Guarda le migrazioni del 30 novembre come esempio e il perché in [ADR 0003](docs/adr/0003-modello-dati-backend.md).

Dopo ogni modifica:

```bash
bun run db:reset   # tutto si applica da zero
bun run db:test    # i permessi sono ancora quelli giusti
```

## Utenti e ruoli

L'app si usa solo da registrati (email e password, senza conferma dell'indirizzo). Chi si registra è `student`; i moderatori e gli admin li promuove un admin.

Il percorso nell'app: presentazione (solo al primo avvio) → scelta *registrati / accedi* → registrazione (nome, email, password di almeno 8 caratteri) → home, subito. Le funzioni sono in `src/data/auth.ts`; le motivazioni in [ADR 0004](docs/adr/0004-accesso-e-registrazione.md).

- **Supabase in cloud:** `config.toml` vale solo in locale. Nel progetto in cloud, nelle impostazioni del provider Email, spegnete *Confirm email* e impostate la lunghezza minima della password a 8; se la conferma resta accesa, chi si registra crea l'account ma non entra nell'app.
- **Primo admin** (una volta per ambiente): registrati dall'app, poi nello Studio (SQL editor) esegui

  ```sql
  update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'tuo.indirizzo@stud.unive.it');
  ```

- **Promuovere un moderatore** (da admin, dall'app): `supabase.rpc('set_user_role', { target_user: '<id>', new_role: 'moderator' })`.
- **Account di prova in locale:** `bun run db:reset` crea, dal seed, tre account già sul campus scientifico (solo nel database locale, mai in cloud):

  | Email | Password | Ruolo |
  | --- | --- | --- |
  | `moderatore@mycampus.test` | `mycampus-moderatore` | moderatore: nella home ha lo scudo *To review* |
  | `studente@mycampus.test` | `mycampus-studente` | studente: ha già due eventi proposti in attesa |
  | `team@mycampus.test` | `mycampus-team` | admin: ha inserito i luoghi da controllare |

## Il campus dell'utente

Ogni utente sceglie il proprio campus dal profilo (`profiles.campus_id`): la scelta segue l'account su ogni dispositivo. Finché non l'ha scelto, la home mostra *No campus selected* con il pulsante per andare al profilo. Il profilo è caricato una volta in `src/app/(app)/_layout.tsx` e condiviso con `useProfile()` (`src/hooks/use-profile.tsx`).

## Mappa del campus

Ogni campus ha la sua pianta (PNG chiaro e scuro nel bucket `campus-maps`) e ogni edificio il suo pin (`map_x`, `map_y` in frazioni 0–1 dell'immagine, testo corto e colori). Gli edifici veri del campus scientifico e la sua mappa arrivano dalla migrazione `20261201141000_scientifico_buildings.sql`; i file da `supabase/storage/campus-maps`. Il perché in [ADR 0005](docs/adr/0005-mappa-a-immagine.md).

Il secondo campus, San Giobbe, è in [docs/san-giobbe.md](docs/san-giobbe.md): cosa c'è già e come aggiungere edifici, piani, luoghi e mappa. Il terzo, Ca' Foscari Zattere (un solo edificio, CFZ), è in [docs/zattere.md](docs/zattere.md).

```bash
bunx supabase seed buckets            # carica (o ricarica) le piante nello Storage locale
bunx supabase seed buckets --linked   # le carica nel progetto in cloud
```

### Foto degli edifici

Ogni edificio può avere una foto (l'ingresso o la facciata), mostrata in cima alla sua schermata. Sta nel bucket pubblico `building-photos` (max 5 MB, JPEG/PNG/WebP) e la caricano i moderatori. Per aggiungerla:

1. carica il file in `building-photos/<id edificio>/`, ad esempio `building-photos/gamma/ingresso.jpg`;
2. scrivi il percorso, senza il nome del bucket, in `buildings.photo_path`:

```sql
update public.buildings set photo_path = 'gamma/ingresso.jpg' where id = 'gamma';
```

Senza `photo_path` (o se la foto non si carica) l'app mostra un riquadro "No image yet".

Le foto del campus scientifico stanno in `supabase/storage/building-photos/<id edificio>/facciata.jpg` e i loro percorsi arrivano dalla migrazione `20261202180000_scientifico_building_photos.sql`. Si caricano nello Storage come le piante:

```bash
bunx supabase seed buckets            # in locale
bunx supabase seed buckets --linked   # nel progetto in cloud
```

## Come lavoriamo

1. Un lavoro può partire da una issue su GitHub; se c'è, la pull request la cita (`Closes #12`).
2. Si lavora su un branch (`feat/ricerca-guidata`, `fix/scheda-luogo`…), mai su `main`.
3. Si apre una pull request verso `main`. La CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) parte a ogni pull request e a ogni push su `main`, con due job:
   - `check`: `bun install --frozen-lockfile` e `bun run check` (lint, tipi, test Jest);
   - `database`: avvia un Supabase temporaneo nella macchina della CI, ricrea il database da zero (`bun run db:reset`) e lancia i test pgTAP (`bun run db:test`). Questo database si butta alla fine del job e non ha niente a che fare con il progetto in cloud.
4. Per fare merge servono una review approvata e i due job verdi. La regola **non** sta nel repository: è una protezione del branch `main` impostata su GitHub (Settings → Branches) da chi amministra il repository.

## Il database: in locale e in cloud

Il database vive in due posti:

- **in locale**, uno per sviluppatore: Supabase in Docker (`bun run db:start`). Qui si scrivono e si provano le migrazioni, con `bun run db:reset` e `bun run db:test`;
- **in cloud**: il progetto Supabase usato dall'app (regione UE). Una modifica ci arriva **solo dopo** che i test della nuova funzione sono passati: in locale e nella CI, con la pull request approvata e unita a `main`.

Per portare in cloud le migrazioni già unite a `main`:

```bash
bunx supabase login
bunx supabase link --project-ref <id-progetto>
bunx supabase db push                # applica al cloud le migrazioni che mancano
bunx supabase seed buckets --linked  # solo se sono cambiati i file in supabase/storage/
```

Il seed (`supabase/seed.sql`, con gli account di prova) vale solo in locale: in cloud non va mai caricato.
