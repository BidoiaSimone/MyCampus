# ADR 0009 — Eventi nella home, pagina Eventi e proposte di tutti

- **Stato:** accettato
- **Data:** 2026-12-07

## Contesto

Il database aveva già gli eventi (ADR 0003): un campus, un edificio o un luogo facoltativi, `is_published` e le iscrizioni. L'app non li mostrava da nessuna parte e solo i moderatori potevano crearli. Il team ha deciso che **chiunque può proporre un evento** e che **i moderatori lo approvano** prima che lo vedano tutti.

## Decisione

- **Home:** tra la mappa e le scorciatoie, "Next on campus" con il prossimo evento pubblicato del campus in una scheda indaco (`NextEvent`): etichetta gialla con giorno e orario ("Today · 14:30 – 16:00"), quanto manca ("Starts in 2 h"), titolo grande, edificio con il pallino nel colore del pin e una freccia gialla. "All events" e la scheda aprono la pagina Eventi. Senza eventi resta una riga tenue che porta comunque lì. La home continua a stare in uno schermo: la mappa si accorcia.
- **Pagina Eventi** (`/events`): blocco indaco con il nome del campus e il titolo giallo, sotto uno slider delle settimane da scorrere ("This week", "Next week", "21 – 27 Dec"… per otto settimane, poi "Later"), ognuna col numero dei suoi eventi; poi "Your proposals" (le proprie proposte in attesa, "Waiting for review") e gli eventi della settimana scelta divisi per giorno ("Today", "Wednesday"…). Le settimane vanno da lunedì a domenica. Toccando un evento in un edificio si apre l'edificio. Il bottone giallo "New event" lo vedono tutti.
- **Nuovo evento** (`/events/new`): un solo modulo — titolo, giorno e orari con `DatePicker` e `TimePicker` di PanelUI, edificio (o "Whole campus"), punto preciso e descrizione. "Send for review" salva l'evento non pubblicato; la schermata conferma e spiega che lo vedrà solo chi l'ha proposto finché un moderatore non lo approva.
- **Database** (migrazione `event_proposals`): colonna `spot`, limiti di lunghezza; chiunque abbia fatto l'accesso inserisce eventi, ma solo non pubblicati, a proprio nome e non già passati; chi propone vede le proprie proposte; pubblicare resta dei moderatori (la policy di modifica non cambia); ci si iscrive solo a eventi pubblicati. Test in `supabase/tests/database/07_event_proposals.test.sql`.
- **Date e orari** scritti a mano in `src/utils/event-time.ts` (24 ore, inglese, ora del telefono), la validazione del modulo in `src/utils/event-form.ts`, entrambe con test.

## Alternative considerate

- **Solo i moderatori creano eventi:** era la prima idea, sostituita dalle proposte di tutti con approvazione.
- **Striscia di eventi, selettore Mappa | Eventi, evento dentro l'intestazione:** provati nei mockup della home, scelta la scheda sopra il dock (H1).
- **Filtri per tipo di evento** (Talks, Social…): scartati, gli eventi non hanno un tipo; al loro posto lo slider delle settimane.
- **Settimana in alto o evento in evidenza nella pagina Eventi:** scelta l'agenda per giorno (E1).
- **Modulo a passi come la ricerca guidata:** scelto il modulo unico (C1), più veloce da compilare.

## Conseguenze

- La schermata dei moderatori per approvare o rifiutare non c'è ancora: per ora un evento si pubblica mettendo `is_published = true` (Studio o SQL). Un rifiuto con motivo richiederà uno stato (in attesa / approvato / rifiutato) al posto del solo `is_published`.
- Chi propone non può modificare né cancellare la propria proposta: modifiche e cancellazioni restano a moderatori e admin.
- Un evento proposto dall'app finisce lo stesso giorno in cui comincia (niente eventi oltre la mezzanotte dal modulo).
