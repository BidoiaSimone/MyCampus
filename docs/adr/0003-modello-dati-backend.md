# ADR 0003 — Modello dati del backend

- **Stato:** accettato
- **Data:** 2026-11-30

## Contesto

Lo schema iniziale (ADR 0001) aveva tre tabelle leggibili da tutti e nessuna scrittura dall'app. Le Checkpoint A, B e C chiedono di più:

- moderatori che inseriscono i luoghi e li **verificano sul posto**, con un controllo indipendente dall'autore (Checkpoint C);
- piani con il nome sui cartelli ("ZETA B"), perché un piano letto male è un rischio (Checkpoint A e C);
- indicazioni a **schede fotografiche**, interne ed esterne, quasi sempre dall'ingresso di un edificio (decisione del 26 ottobre);
- dati d'uso per lo stadio *Learn* (Checkpoint B).

Il 30 novembre il team ha deciso inoltre che **tutti si registrano** (per ricevere in futuro notifiche email) e che l'app aggiunge gli **eventi** del campus, a cui ci si iscrive.

## Decisione

Restiamo su Supabase senza un server nostro (ADR 0001): tabelle, Row Level Security e due funzioni SQL. Lo schema è in sette migrazioni del 30 novembre, una per argomento.

- **Accesso solo da registrati.** Email e password, con conferma dell'indirizzo. Il ruolo `anon` non ha permessi su nessuna tabella; tutte le policy sono `to authenticated`.
- **Tre ruoli** in `profiles.role`: `student` (predefinito alla registrazione), `moderator`, `admin`. Il ruolo cambia solo con `set_user_role`, che solo un admin può chiamare; un admin non può togliersi il ruolo, così ne resta sempre uno.
- **Permessi in tre livelli.** Ogni migrazione prima revoca tutto ad `anon` e `authenticated`, poi concede solo le colonne necessarie, poi aggiunge le policy RLS. Le colonne di verifica, l'autore e il ruolo non sono scrivibili dai client.
- **Verifica dei luoghi come sì/no** (`places.is_verified`) con `verified_by` e `verified_at`. La imposta solo `verify_place`; l'autore di un luogo non può verificarlo (regola dei quattro occhi, anche come vincolo di tabella). Spostare un luogo verificato (edificio, piano o aula) annulla la verifica; correggere nome o descrizione no.
- **Niente bozze né archivio.** Tutti i registrati vedono tutti i luoghi; quelli non verificati l'app li segna "not verified yet". Un luogo sbagliato si cancella e se ne inserisce uno corretto: i moderatori cancellano i luoghi non verificati, gli admin qualsiasi luogo.
- **Campus e piani.** Ogni edificio appartiene a un campus (`scientifico` lo crea la migrazione). Un luogo può stare solo su un piano che esiste in `building_floors`.
- **Percorsi** verso un luogo o verso un edificio, con schede (`route_steps`) in inglese obbligatorio e italiano facoltativo. Gli studenti vedono solo i percorsi pubblicati.
- **Eventi.** Ogni evento appartiene a un campus e può stare in un edificio o in un luogo; senza nessuno dei due vale per tutto il campus. `event_subscriptions` collega profili ed eventi (una riga per iscrizione); la vista `my_upcoming_events` dà alla home gli eventi a cui sei iscritto. Le email non sono ancora inviate: `profiles.notify_by_email` (spento di default) registra solo il consenso.
- **Uso anonimo della ricerca** in `search_events`: categoria, edificio, luogo e ora, senza utente. Lo leggono solo i moderatori, aggregato nella vista `category_search_stats`.
- **Foto** in due bucket pubblici (`place-photos`, `route-photos`), max 5 MB, JPEG/PNG/WebP; scrivono solo i moderatori. Nel database si salva il percorso, mai l'URL.
- **Test del database** con pgTAP in `supabase/tests/database/` (`bun run db:test`).

## Alternative considerate

- **Un server nostro (Node/FastAPI):** già scartato nell'ADR 0001.
- **Ruolo dentro il token di login** (custom access token hook): più veloce, ma una retrocessione vale solo al rinnovo del token e l'hook va configurato a mano in ogni ambiente.
- **Quattro stati del luogo** (bozza, annunciato, verificato, archiviato) e una tabella con lo storico delle verifiche: più tracciabilità, ma il team ha scelto un modello più semplice. Chi ha verificato e quando restano su `places`.
- **Iscrizioni come lista dentro `profiles`:** senza chiave esterna gli eventi cancellati resterebbero nella lista, e "chi è iscritto a questo evento?" (serve per le email) richiederebbe di leggere tutti i profili.
- **Scorciatoie della home salvate nel profilo:** abbandonate. Una volta imparato dov'è un luogo non lo si cerca più; la home mostrerà i prossimi eventi.

## Conseguenze

**Positive**

- "Verificato" vuol dire sempre che un moderatore diverso dall'autore ha chiamato `verify_place`, con nome e data.
- I test provano le regole più importanti: senza account non si legge nulla, nessuno scrive la verifica o il proprio ruolo, l'autore non verifica.

**Negative e rischi**

- **L'app richiede il login:** finché non c'è la schermata di accesso, le query dell'app falliscono con "permission denied".
- Il primo admin va creato a mano una volta per ambiente (vedi README).
- **Studi dei docenti:** la categoria "Professor's office" resta attiva anche se la Checkpoint A li escludeva dal perimetro. Decisione del team del 30 novembre.
- Le foto sono leggibili da chiunque abbia l'URL, anche senza account.
- `search_events` non ha limiti: i conteggi si possono gonfiare di proposito.
- Il servizio email di Supabase in cloud è solo per test: prima delle notifiche serve un mittente SMTP nostro.
