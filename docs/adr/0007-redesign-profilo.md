# ADR 0007 — Nuovo profilo, sign out e cambio campus in sheet

- **Stato:** accettato
- **Data:** 2026-12-02

## Contesto

Il profilo era una lista di sezioni sotto la barra indaco: il campo del nome, l'elenco dei campus con le caselle di selezione e un pulsante "Sign out" con il bordo. Il campus si salvava appena si toccava un'opzione, quindi bastava un tocco sbagliato per cambiare la mappa e la ricerca della home. Anche il sign out partiva subito, senza conferma, e non si distingueva dagli altri pulsanti.

## Decisione

- **Struttura della schermata.** In alto c'è un blocco indaco con indietro, avatar giallo con le iniziali, nome ed email. Sopra il blocco sale una card con i dati: il nome (con la matita diventa un campo con Annulla/Salva), l'email e il ruolo. Sotto, il campus prende tutto lo spazio che resta: la mappa vera del campus (un pulsante che apre `/map`), il nome e "Change campus". In fondo c'è il sign out, rosso pieno. La schermata disegna la sua intestazione (`headerShown: false`). La pagina non scorre: sta in una schermata, e sui telefoni bassi si accorcia la mappa.
- **Sign out con conferma**, in uno sheet (`/sign-out`, `presentation: 'formSheet'`, altezza adattata al contenuto). Il pulsante rosso esce; "Cancel" chiude lo sheet.
- **Cambio campus in uno sheet** (`/change-campus`), in due passi: si sceglie dalla lista, poi si conferma il passaggio "da → a" con l'elenco di cosa cambia. Chi non ha ancora un campus salta la conferma. La regola sta in `campusSwitchAction` (`src/utils/campus-switch.ts`, con test). Lo stesso sheet si apre dalla home (nome del campus, schermata "No campus selected") e dalla mappa.
- **Nuovi colori** in `theme.ts`: `profileHero`, `onProfileHero`, `profileHeroMuted`, `heroButton`, `profileBackground`, `profileCard`, `dangerFill`, `onDangerFill`, `dangerSoft`. In `global.css` i token rossi di PanelUI (`destructive`, `destructive-solid-foreground`, `destructive-soft`) usano il nostro rosso, così `Button variant="destructive"` ha lo stesso colore del pulsante del profilo.

## Alternative considerate

- **Dialog centrato o `Alert.alert` per il sign out:** il più semplice e nativo, ma lontano dal pollice. Lo sheet tiene i pulsanti in basso e lascia spazio per spiegare che nome e campus restano salvati.
- **Card con le caselle di selezione e salvataggio immediato:** un passo in meno, ma un tocco sbagliato cambia subito la home. Con due passi la scelta è esplicita.
- **Tutto lo schermo indaco con card raggruppate** e **tessera studente**: valutate nei mockup, scartate per la struttura con il blocco indaco in alto e la card che gli sale sopra.

## Conseguenze

- Gli sheet sono route della Stack di `(app)`: si aprono con `router.push('/sign-out')` e `router.push('/change-campus')` da qualsiasi schermata dopo l'accesso.
- `sheetAllowedDetents: 'fitToContents'`: se i campus diventano molti, la lista scorre dentro uno spazio alto al massimo 360 pt.
- Dopo il sign out le route protette portano alla schermata accedi/registrati e lo sheet si chiude da solo.
