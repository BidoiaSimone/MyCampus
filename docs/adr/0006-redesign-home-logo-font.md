# ADR 0006 — Nuova home, nuovo logo e font Sora

- **Stato:** accettato (sostituisce la disposizione della home descritta nell'ADR 0005 e il logo "Ask Bubble")
- **Data:** 2026-12-01

## Contesto

La home aveva, dall'alto, la barra di ricerca, le 4 scorciatoie scelte dal profilo e una mappa piccola. Sui telefoni grandi la ricerca e le scorciatoie stavano dove il pollice non arriva, e la mappa, che è la cosa più utile a chi arriva per la prima volta, era la parte più sacrificata. Il logo "Ask Bubble" era una bozza, e l'app usava il font di sistema senza un carattere suo.

## Decisione

- **Home in una schermata sola, senza scorrere.** In alto ci sono l'icona dell'app, il campus scelto (toccandolo si va al profilo per cambiarlo) e l'avatar con le iniziali. Al centro la mappa prende tutto lo spazio che resta ed è un unico pulsante che apre `/map`. In basso, dove arriva il pollice, ci sono 4 bottoni tonali in griglia 2×2 e la barra di ricerca in giallo tenue. La home disegna la sua intestazione, senza la barra indaco delle altre schermate.
- **Scorciatoie fisse per tutti:** aula, aula studio, microonde, bar (`HOME_SHORTCUTS` in `src/utils/shortcuts.ts`). La scelta dal profilo e il suo salvataggio sul telefono sono stati tolti.
- **Nuovo logo:** una "m" che finisce in un punto giallo, da cui parte una C tratteggiata (Campus) che arriva a un bersaglio. È il percorso da dove sei a dove devi andare. `AppLogo` lo disegna in due varianti: `icon` (riquadro indaco, l'icona dell'app) e `mark` (solo il marchio).
- **Font Sora per tutto** (logo, titoli, testo), Google Fonts con licenza OFL. I quattro pesi usati (400, 500, 600, 700) sono file in `assets/fonts` caricati con `useFonts` all'avvio; lo splash resta finché non sono pronti. Le classi `font-normal`…`font-bold` di PanelUI puntano a Sora tramite `--font-*` in `global.css`; nel codice nostro si usa `fontFamily: Fonts.*` invece di `fontWeight`.
- **Nuovi colori** in `theme.ts` e `global.css`: `tonal` (fondo dei bottoni), `searchFill`/`searchIcon` (barra gialla tenue), `avatar`/`onAvatar`, `brand`/`onBrand` e `logoMark` per il logo.

## Alternative considerate

- **Tenere le scorciatoie personalizzabili:** poco usate da chi arriva per la prima volta, che è il nostro utente, e un'impostazione in più da spiegare. Quattro scorciatoie scelte da noi coprono le domande più frequenti.
- **Ricerca in alto:** più vicina alle abitudini del web, ma scomoda da raggiungere con una mano.
- **SF Pro (font di sistema):** nativo, si adatta da solo alla dimensione del testo scelta nelle impostazioni e non va caricato, ma l'app non avrebbe un carattere riconoscibile. Il team ha scelto Sora.
- **Pacchetto `@expo-google-fonts/sora` invece dei file in `assets/fonts`:** equivalente; i file evitano una dipendenza in più per quattro pesi.

## Conseguenze

- Un testo scritto con un `Text` di React Native senza `fontFamily` esce nel font di sistema: usare `Typography` di PanelUI oppure `Fonts` da `theme.ts`.
- Con un font caricato da noi, iOS non adatta da solo la dimensione del testo alle impostazioni di accessibilità come fa con SF Pro: va verificato con il testo grande attivo.
- Le icone native dell'app (`assets/images`, `assets/expo.icon`) e lo splash hanno ancora il vecchio aspetto: vanno rifatte con il nuovo logo.
