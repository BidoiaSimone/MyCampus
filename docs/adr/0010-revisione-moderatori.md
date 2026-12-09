# ADR 0010 — La revisione dei moderatori ("To review")

- **Stato:** accettato
- **Data:** 2026-12-09

## Contesto

Con gli eventi proposti da tutti (ADR 0009) e i luoghi nuovi inseriti dal team, i moderatori devono poter approvare o rifiutare dall'app. Il database aveva già quasi tutto: `verify_place` (con i quattro occhi: chi inserisce un luogo non può verificarlo), la cancellazione dei luoghi non verificati e la pubblicazione degli eventi.

## Decisione

- **Entrata (A1):** nella home, per moderatori e admin, uno scudo accanto all'avatar con un numero giallo: eventi proposti più luoghi da controllare, senza quelli inseriti da chi guarda (`fetchReviewCount`). Si aggiorna tornando alla home.
- **Schermata (V1):** `/review` ha nel blocco indaco le schede *Events | Places* col numero di quelli in attesa; sotto, una card per proposta con tutto quello che serve per decidere e Reject e Approve in fondo, senza aprire altre schermate.
  - Luogo: tipo (etichetta gialla), edificio · piano · aula, dove di preciso, chi l'ha inserito e quando. Sopra la lista, il promemoria di controllarli di persona prima di approvarli. Se il luogo l'ha inserito chi guarda, Approve non c'è: deve verificarlo un altro moderatore.
  - Evento: giorno e orario (etichetta gialla), dove, descrizione, chi l'ha proposto e quando.
  - Fatto, la card diventa una riga: approvata, con *Undo* che la rimette in attesa (`verify_place(…, false)` o `is_published = false`), oppure rifiutata, senza Undo perché è cancellata.
- **Approvare:** luogo → `verify_place`; evento → `is_published = true`.
- **Rifiutare = cancellare**, dopo una conferma. Il motivo non si salva.
- **Rotte protette** con `Stack.Protected guard={canReview(role)}`: per gli studenti `/review` non esiste. I permessi veri restano nel database.
- **Database** (migrazione `moderator_review`): i moderatori cancellano gli eventi non pubblicati (prima solo gli admin; un evento già pubblico lo toglie ancora solo un admin) e leggono i profili, per vedere chi ha proposto o inserito qualcosa. Test in `supabase/tests/database/08_moderator_review.test.sql`.
- **Account di prova** nel seed (solo in locale): moderatore, studente e admin, con proposte e luoghi da revisionare.

## Alternative considerate

- **Barra "To review" nell'indaco della home (A2) o sezione nel profilo (A3):** scartate per lo scudo, che non cambia la home per gli studenti.
- **Elenco + dettaglio (V3):** implementato per primo, con la spunta obbligatoria *I checked it on site*; sostituito da V1, più veloce: si decide dalla lista. Il controllo sul posto resta un promemoria, non una spunta.
- **Una proposta alla volta (V2):** scartata.
- **Stato "rifiutato" con il motivo:** più completo, ma serviva una colonna nuova per eventi e luoghi; per ora si cancella.

## Conseguenze

- Chi ha proposto un evento rifiutato lo vede sparire da "Your proposals" senza sapere perché.
- Un moderatore che ha inserito un luogo ha bisogno di un secondo moderatore per verificarlo.
- I moderatori leggono tutti i profili (nome, lingua, ruolo, campus; l'email no: sta in `auth.users`).
