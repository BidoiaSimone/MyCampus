# Checkpoint E — Ambiente, CI/CD, rilascio (MyCampus)

## Frase di apertura (se serve)

"Chiunque nel team può ricostruire MyCampus da zero con cinque comandi, e lo abbiamo fatto davvero, in un clone pulito, la sera dell'11 dicembre. Il rebuild si ripete, ma non è verde: il lint e il controllo dei tipi falliscono su `main` da giorni e tre test del database su 113 sono rossi. Nessuno se n'era accorto perché finora `bun run check` si lanciava a mano, quando ci si ricordava. È proprio il motivo della CI che aggiungiamo adesso: rende visibile il rosso **prima** del merge, non dopo. Il rischio principale resta lo stesso della Checkpoint C: **dati sbagliati** che mandano uno studente nel posto sbagliato."

Ogni affermazione qui sotto è in una di tre colonne:

- **Dimostrato:** l'abbiamo eseguito o visto, con l'evidenza (file, commit, output).
- **Pianificato:** deciso o proposto, non ancora fatto.
- **Non verificato:** potrebbe essere vero, ma non l'abbiamo controllato.

Commit di riferimento: `main` = `41c4dae` (merge della PR #32, piantine di Alfa e Zeta), branch locale `chore/ci` = `09aaacc`. I branch di questo lavoro non sono ancora su GitHub: gli hash possono cambiare al merge.

---

## 1. Ambiente

### Versioni fissate

| Cosa | Versione | Dove è fissata |
|---|---|---|
| Node | 24 (in uso: v24.22.1) | [`.nvmrc`](../../.nvmrc) |
| Bun | 1.4.2 | `package.json` → `packageManager`; la CI usa la stessa |
| Dipendenze JS | versioni esatte | `bun.lock`, installato con `bun install --frozen-lockfile` |
| Expo SDK | 58 (`expo ~58.1.2`), React Native 0.88.2, TypeScript ~6.0.3 | `package.json` + `bun.lock` |
| Supabase CLI | 2.122.1 | `bun.lock` (devDependency `supabase`); la CI usa la stessa |
| PostgreSQL | major 17 | `supabase/config.toml` → `[db] major_version = 17` |
| Schema del database | 30 migrazioni, l'ultima `20261211190000_floor_plan_images` | `supabase/migrations/` |

**Non fissati:** la versione di Docker Desktop e di macOS; Python e `rsvg-convert`, che servono solo a chi ridisegna mappe e piantine (`scripts/`); le **immagini Docker** di Supabase, che dipendono dalla versione della CLI e da `supabase/.temp/` (vedi sotto).

### Comandi (da un clone pulito)

```bash
bun install --frozen-lockfile   # dipendenze esatte da bun.lock
bun run check                   # lint + tsc --noEmit + Jest
bun run db:start                # Supabase in Docker
bun run db:reset                # database da zero: 30 migrazioni + seed.sql + file dei bucket
bun run db:test                 # test pgTAP in supabase/tests/database/
bun run db:stop
```

### Configurazione

- **`.env.example`** → da copiare in `.env.local` (non versionato). Contiene l'URL del progetto in **cloud**; per lavorare sul database locale va sostituito con l'API URL e la chiave che stampa `bun run db:start` (README, *Primo avvio*).
- **`supabase/config.toml`** vale solo in locale: `project_id = "mycampus"`, porte (API 54321, DB 54322, Studio 54323), seed, i tre bucket (`campus-maps`, `building-photos`, `floor-plans`) con i file in `supabase/storage/`.
- **Il database vive in due posti:** una copia locale per ogni sviluppatore (Docker) e il progetto in cloud. Una modifica arriva in cloud solo dopo che i test della nuova funzione sono passati (README, *Il database: in locale e in cloud*).

### Come si riconosce che cosa gira

- **Versione dell'app:** `0.1.0` in `app.json` (`expo.version`) e in `package.json` (`version`), impostata da Alberto nel commit `ba53108` (PR #32). L'app oggi **non** mostra la versione a schermo.
- **Tag:** `v0.1.0` sul commit rilasciato. Non c'è ancora (vedi *Rilascio*).
- **Versione del database:** l'ultima migrazione applicata. In locale si legge nell'output di `bun run db:reset` (l'ultima riga *Applying migration*) oppure con `select max(version) from supabase_migrations.schema_migrations;`. Al rebuild era `20261211190000`.

### Cosa ha mostrato il rebuild pulito

Evidenza completa: [`evidence/rebuild-pulito.md`](evidence/rebuild-pulito.md) (2026-12-11, 23:15–23:19, commit `0238db5`).

| Passo | Esito |
|---|---|
| `bun install --frozen-lockfile` | OK, 1058 pacchetti in 2,48 s (1 postinstall bloccato: `@parcel/watcher`) |
| `bun run lint` | **6 errori** in `src/components/draggable-surface.tsx` (arrivato con la PR #32) |
| `bun run typecheck` | **6 errori** in `src/components/zoomable-map.tsx`, file non più usato e rotto dal commit `4df171c` del 2026-12-07 |
| `bun run test` | OK: 23 suite, 139 test |
| `bun run db:start` / `db:reset` | OK: 30 migrazioni, seed, 24 file nei bucket |
| `bun run db:test` | **110/113**: falliscono `09_news` (1) e `11_zattere` (2) |

Due scoperte sull'ambiente:

1. **Bun:** in locale c'è 1.4.5, `packageManager` dice 1.4.2. L'installazione con 1.4.5 funziona, ma la versione dichiarata non è quella usata, e la CI userà 1.4.2.
2. **Immagini Supabase diverse da macchina a macchina:** `supabase link` scrive in `supabase/.temp/` (non versionata) le versioni del progetto in cloud, e da quel momento `db:start` usa quelle. Nel repository di Simone chiede `postgrest:v17.1`, un'immagine che non si scarica (`not found`), e lo stack locale non riparte più. Un clone senza `link`, e quindi anche la CI, usa le versioni predefinite della CLI (postgres `17.11.0.006`, postgrest `v16.5`).

### Tabella — Ambiente

| Dimostrato | Pianificato | Non verificato |
|---|---|---|
| Versioni fissate di Node (`.nvmrc`, commit `253b2e1`), dipendenze (`bun.lock`), Supabase CLI e Postgres major ([evidenza](evidence/rebuild-pulito.md)) | Allineare Bun: o `packageManager` sale a 1.4.5, o il team usa 1.4.2 (decisione del compagno che segue le dipendenze) | Che il rebuild riesca su Windows o Linux: l'abbiamo fatto solo su macOS arm64 |
| Rebuild da clone pulito eseguito il 2026-12-11 con i comandi del README: install, Jest e `db:reset` OK; lint, tipi e 3 test pgTAP rossi ([evidenza](evidence/rebuild-pulito.md), commit `e8aa7fc`) | Branch `fix/check-verde` (locale): lint e tipi verdi, 112/113 pgTAP; resta `09_news`, da decidere con chi segue il database ([evidenza](evidence/rebuild-pulito.md#dopo-il-rebuild-il-branch-fixcheck-verde)) | Che il rebuild sia verde dopo `fix/check-verde` e la correzione di `09_news` |
| Versione `0.1.0` in `app.json` e `package.json` (commit `ba53108`) | Mostrare la versione nell'app (es. nel profilo), per riconoscerla dal telefono | Che le immagini Supabase predefinite della CLI e quelle del cloud si comportino allo stesso modo |
| Ultima migrazione applicata al rebuild: `20261211190000_floor_plan_images` ([evidenza](evidence/rebuild-pulito.md#4-bun-run-dbreset--ok)) | Tag `v0.1.0` (vedi *Rilascio*) | Lo stato del database in cloud: non lo abbiamo toccato né letto |
| Differenza di immagini Supabase tra repository con `link` e clone pulito, con l'errore `postgrest:v17.1 not found` ([evidenza](evidence/rebuild-pulito.md#differenze-note-tra-gli-ambienti)) | Decidere come fissare le immagini locali (es. non usare `link` nella cartella di lavoro, o aggiornare la CLI) | |

---

## 2. CI/CD

### Processo

**Come abbiamo lavorato finora.** Ogni funzione su un branch (`feat/…`, `chore/…`) e una pull request verso `main`: nella storia git ci sono i merge delle PR dalla #2 alla #32 (manca la #14). Le review le abbiamo fatte **di persona**, lavorando insieme: non sono tracciate su GitHub. Quindi la review è **dichiarata, non dimostrata**. Dalla storia git si vede anche che chi ha fatto il merge è la stessa persona che ha scritto i commit (es. PR #19, #20, #28, #31 e #32 di Alberto, unite da Alberto; PR #26 e #30 di Simone, unite da Simone). Nessun commit cita una issue.

**Ruoli (decisi):**

- Simone: database e migrazioni.
- Alberto: la maggior parte dell'interfaccia.
- Simone e Alberto si fanno la review a vicenda.
- Gli altri due membri del gruppo: ruolo nel processo **da assegnare**.

**Da adesso (proposta, non ancora confermata dal team):**

| Domanda | Proposta |
|---|---|
| Chi integra (fa il merge)? | Il **reviewer**, dopo aver approvato su GitHub, non l'autore |
| Chi ripara una CI rossa? | L'**autore** della PR: finché è rossa la PR non entra |
| Chi autorizza il rilascio? | **Simone e Alberto insieme** |
| Cosa impedisce di saltare i passi? | La protezione del branch `main` su GitHub: PR obbligatoria, 1 approvazione, job `check` e `database` verdi. È un'impostazione del repository, non un file: la attiva Simone |

### Tecnologia

File: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) (commit `0238db5`, più `09aaacc` per Node).

- **Quando parte:** a ogni `pull_request` verso `main` e a ogni `push` su `main`. Un nuovo push sullo stesso branch annulla il giro precedente.
- **Job `check`:** checkout → Node da `.nvmrc` → Bun 1.4.2 (come `packageManager`) → `bun install --frozen-lockfile` → `bun run check` (lint, `tsc --noEmit`, Jest).
- **Job `database`:** checkout → Bun → Supabase CLI 2.122.1 (come `bun.lock`) → `supabase start` senza i servizi che i test non usano (Studio, mail, log, edge runtime, pooler…) → `bun run db:reset` → `bun run db:test`. Il database nasce e muore nella macchina della CI: niente `link`, niente segreti, niente cloud.
- **Artefatto:** ogni job salva il proprio log (`check-log`, `db-test-log`) come artefatto della run, anche quando fallisce. Non c'è ancora un artefatto installabile dell'app: EAS non è configurato.
- **CD:** non c'è. Il passaggio delle migrazioni in cloud (`supabase db push`) resta manuale, dopo il merge con la CI verde.

L'avvio ridotto del job `database` lo abbiamo provato in locale: stessi 6 container, stesso esito dei test ([evidenza](evidence/rebuild-pulito.md#prova-aggiuntiva-i-servizi-della-ci)).

### Passi ancora da fare (Simone, su GitHub)

1. **Prima run verde.** Push di `chore/ci` e PR verso `main`. Su `main` di oggi i job saranno **rossi** (lint, tipi, pgTAP: vedi sopra). La run verde arriva dopo `fix/check-verde` e la correzione di `09_news`. Link della run: *da inserire*.
2. **PR rossa di prova.** Un branch con un errore voluto (es. un test Jest che si aspetta il valore sbagliato) e la PR: la CI deve fallire e il pulsante *Merge* deve restare bloccato. Screenshot e link: *da inserire*. Poi la PR si chiude senza merge.
3. **Protezione di `main`.** GitHub → Settings → Branches → *Add branch ruleset* (o *branch protection rule*) su `main`: *Require a pull request before merging*, *Required approvals: 1*, *Require status checks to pass* con `check` e `database` (compaiono nell'elenco solo dopo la prima run), *Do not allow bypassing* se disponibile.

### Tabella — CI/CD

| Dimostrato | Pianificato | Non verificato |
|---|---|---|
| Branch + PR per funzione: merge delle PR #2–#32 (manca la #14) nella storia git di `main` | Il reviewer fa il merge, l'autore ripara la CI rossa, il rilascio lo autorizzano Simone e Alberto insieme (**proposta**) | Le review fatte finora: avvenute di persona, **dichiarate**, non tracciate su GitHub |
| Workflow con trigger, job `check` e `database` e artefatti dei log (commit `0238db5`) | Prima run verde su GitHub (passo 1) | Che le action (`actions/checkout@v4`, `actions/setup-node@v4`, `oven-sh/setup-bun@v2`, `supabase/setup-cli@v1`, `actions/upload-artifact@v4`) e le loro opzioni siano corrette: stanotte non abbiamo potuto aprire la loro documentazione; lo dirà la prima run |
| I comandi dei due job, eseguiti in locale nel clone pulito, compreso l'avvio ridotto di Supabase ([evidenza](evidence/rebuild-pulito.md)) | PR rossa di prova che resta bloccata (passo 2) | Durata della CI e limiti dei minuti gratuiti di GitHub Actions |
| Senza CI il rosso è passato inosservato: `tsc` fallisce su `main` dal 2026-12-07 (`4df171c`), il lint dalla PR #32 ([evidenza](evidence/rebuild-pulito.md)) | Protezione di `main`: PR, 1 approvazione, `check` e `database` obbligatori (passo 3) | Che ogni lavoro parta da una issue: nessun commit ne cita una e non abbiamo potuto consultare le issue |
| | Ruolo nel processo per gli altri due membri: **da assegnare** | |

---

## 3. Rilascio

### Chi decide

Il rilascio lo autorizzano Simone e Alberto insieme (proposta, vedi sopra). **Release 0.1.0** = la versione che contiene le piantine di Alfa e Zeta (PR #32, `main` = `41c4dae`), **quando è verificata su un build locale pulito**. Il 2026-12-11 la verifica non è passata (lint, tipi, 3 test pgTAP), quindi il tag `v0.1.0` **non** è stato creato. Si crea dopo il merge delle correzioni e con un rebuild pulito verde.

### Esposizione: a chi arriva un cambiamento, e quanto alla volta

- **Un edificio alla volta, una funzione alla volta** (Checkpoint B): prima le aule, poi i servizi come i microonde.
- **I campus uno per uno:** prima Scientifico (migrazioni del 1° dicembre), poi San Giobbe e Zattere/CFZ (migrazioni dell'11 dicembre, [docs/san-giobbe.md](../san-giobbe.md), [docs/zattere.md](../zattere.md)). Chi non ha scelto quel campus non vede niente di nuovo.
- **Il booleano di verifica dei luoghi** (`places.is_verified`, migrazione `20261130102000_place_verification.sql`): un luogo inserito aspetta un moderatore. Esempio: i luoghi di CFZ arrivano tutti da verificare (test `11_zattere`, asserzione 5).
- **Prima i moderatori:** quello che il team inserisce lo vedono prima i moderatori in *To review* ([ADR 0010](../adr/0010-revisione-moderatori.md)), con i quattro occhi: chi inserisce un luogo non può verificarlo.

### Segnale dagli utenti

Oggi **non c'è**: non sappiamo se un luogo è sbagliato finché qualcuno del team non se ne accorge. Proposta minima, **una sola**: nella scheda del luogo un pulsante *Wrong info?* che salva una segnalazione (luogo, utente, ora) in una tabella nuova con RLS. Il luogo segnalato ricompare in *To review* per i moderatori. Misura: segnalazioni per luogo. Stato: **pianificato**.

### Recupero

| Guasto | Come si torna indietro | Stato |
|---|---|---|
| Migrazione sbagliata | Una **nuova migrazione correttiva**: le migrazioni già applicate non si modificano. Prima si prova in locale e in CI (`db:reset` + `db:test`), poi va in cloud | Il metodo è nel README; correzione in CI pianificata |
| Dato sbagliato (luogo, piano, aula) | Correzione di un **moderatore**: `verify_place(…, false)` lo rimette in attesa, oppure si cancella e si reinserisce | Le funzioni esistono (test `02` e `08`); nessun caso reale registrato |
| App sbagliata | Ripubblicare l'**EAS Update precedente** | Pianificato ([ADR 0001](../adr/0001-stack-tecnologico.md)): EAS non è configurato, non c'è `eas.json` e l'app non è ancora distribuita |

### Controlli proporzionati al rischio "dati sbagliati"

- **Quattro occhi sui luoghi:** chi inserisce non verifica (PR #19/#20, test pgTAP `08_moderator_review`, 12 asserzioni: verdi al rebuild).
- **pgTAP sui permessi e sulle regole:** 11 file, 113 asserzioni, eseguiti nel rebuild pulito (110 verdi).
- **Migrazioni provate in CI prima del cloud:** il job `database` ricrea il database da zero a ogni PR; in cloud si va solo dopo il merge con la CI verde. Pianificato: la CI c'è, la prima run no.

Il controllo pesa dove pesa il rischio: un'icona sbagliata costa poco, un piano sbagliato manda uno studente in ritardo a un esame. Per questo i dati dei luoghi hanno due controlli indipendenti (test e moderatore) e il resto uno solo (test).

### Domande aperte

- **Backup del progetto Supabase in cloud:** quale piano usiamo e se fa backup. L'ADR 0001 dice che il piano gratuito non li fa: non l'abbiamo verificato. Oggi la copia di sicurezza sono le migrazioni e il seed nel repository, che ricreano lo schema ma **non** i dati inseriti in cloud dai moderatori.
- **Pausa del progetto gratuito dopo un periodo di inattività** (una settimana secondo l'ADR 0001, non verificato): chi se ne accorge e chi lo riattiva?

### Tabella — Rilascio

| Dimostrato | Pianificato | Non verificato |
|---|---|---|
| Campus aggiunti uno per uno: migrazioni Scientifico (`20261201141000`), San Giobbe (`20261211120000`), Zattere (`20261211130000`) | Tag `v0.1.0` dopo il merge delle correzioni e un rebuild pulito verde, autorizzato da Simone e Alberto | Che "un edificio alla volta" abbia prodotto un feedback utile dagli utenti: nessun dato raccolto |
| Booleano di verifica e quattro occhi: test `02` e `08` verdi nel rebuild ([evidenza](evidence/rebuild-pulito.md#5-bun-run-dbtest--fallisce-3-asserzioni-su-113)) | Segnale utente *Wrong info?* → *To review* | Backup del piano Supabase in uso |
| La verifica 0.1.0 su build pulito è stata fatta e **non è passata**: per questo il tag non c'è ([evidenza](evidence/rebuild-pulito.md)) | Recupero app con EAS Update (serve configurare EAS) | Pausa del progetto gratuito per inattività |
| | Migrazioni correttive provate in CI prima del cloud | Che i luoghi già inseriti siano stati controllati sul posto |
