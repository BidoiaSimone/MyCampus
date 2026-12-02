# ADR 0008 — Nuova ricerca guidata

- **Stato:** accettato
- **Data:** 2026-12-02

## Contesto

I passi della ricerca guidata erano liste di card uguali sotto la barra indaco della Stack: al passo 1 le 24 categorie una dopo l'altra, senza ordine visibile; al passo 2 gli edifici con solo nome e indirizzo. Home e profilo avevano già un aspetto loro (bottoni tonali, blocco indaco con la card che sale sopra), la ricerca no.

## Decisione

- **Blocco indaco in alto** (`SearchHero`) al posto della barra della Stack (`headerShown: false` sui passi 1 e 2): indietro, la barra dei passi (tre segmenti, gialli quelli fatti), titolo in giallo e una riga di spiegazione. Sopra il blocco sale il fondo chiaro con le scelte, come la card del profilo.
- **Passo 1:** in cima le quattro "Most asked" (le stesse scorciatoie della home, `HOME_SHORTCUTS`) come bottoni gialli 2×2 (`ShortcutGrid` con `tone="accent"`); sotto, gli altri servizi divisi in gruppi (`CATEGORY_GROUPS` in `src/utils/category-groups.ts`, con test), due per riga. In fondo, dove arriva il pollice, un campo violaceo filtra l'elenco mentre scrivi (nomi inglesi e italiani, senza badare ad accenti e maiuscole). La ricerca resta guidata: il campo restringe le scelte, non cerca testo libero.
- **Passo 2:** il servizio scelto resta in alto come chip gialla; toccandola si torna al passo 1. Ogni edificio è una card con la foto piccola, il nome, il testo del suo pin nel colore della mappa e "2 places · Ground floor" (`summarizePlaces`, con test). Con più edifici, "Show all N places" salta la scelta dell'edificio: il passo 3 riceve `ALL_BUILDINGS` e mostra i luoghi di tutti, con il nome dell'edificio.
- **Nessuna mappa al passo 2**: la mappa resta nella home e in `/map`.
- **Avatar della home** giallo con le iniziali indaco (`avatar`/`onAvatar`), negli stessi colori della ricerca.
- **Nuovi colori** in `theme.ts`: `searchHero`, `onSearchHero`, `searchHeroTitle`, `searchHeroMuted`, `searchSheet`, `searchCard`, `filterFill`, `filterIcon`, `filterPlaceholder`.

## Alternative considerate

- **Ricerca come sheet sopra la mappa:** risponde subito a "dove", ma avrebbe fatto della mappa la base della ricerca e cambiato tutta la navigazione.
- **Una domanda alla volta con liste raggruppate stile iOS:** molto vicina alle linee guida Apple, ma meno legata a home e profilo.
- **Intestazione bianca con le scritte indaco:** provata nei mockup, scartata per il blocco indaco con il titolo giallo.

## Conseguenze

- I gruppi sono scritti nel codice: una categoria nuova nel database compare in "Other" finché non la si aggiunge a `CATEGORY_GROUPS`.
- `fetchPlaces` ora restituisce anche il nome dell'edificio e accetta `null` per "tutti gli edifici".
- Il passo 3 ha ancora la barra della Stack e la lista di prima: va allineato in un secondo momento.
