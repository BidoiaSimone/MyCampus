# ADR 0005 — Mappa del campus a immagine, una per campus

- **Stato:** accettato (sostituisce la parte sulla mappa dell'ADR 0002)
- **Data:** 2026-12-01

## Contesto

L'ADR 0002 prevedeva una mappa geografica con MapLibre (il componente `Map` di PanelUI). A chi arriva per la prima volta serve però capire *quale edificio è quale*, non le strade intorno: la mappa geografica non mostra i nomi Alfa, Beta… né gli ingressi, e in Expo Go non funziona (codice nativo, serve una development build). Ogni utente ha ora un campus nel profilo (`profiles.campus_id`), quindi la mappa deve essere quella del suo campus.

## Decisione

- **La mappa è una pianta disegnata** (PNG 9:16, una versione chiara e una scura) con sopra i **pin degli edifici**: capsule di vetro con il nome corto (es. GAMMA) nel colore dell'edificio. Su iOS 26+ il vetro è il Liquid Glass di sistema (`expo-glass-effect`), altrove un vetro semitrasparente del tema.
- **Una mappa per campus, nel database.** `campuses` ha il percorso delle due immagini e le loro dimensioni; `buildings` ha la posizione del pin (`map_x`, `map_y`: frazioni 0–1 dell'immagine, quindi valide a qualsiasi dimensione e zoom), il testo corto e i due colori. Le immagini stanno nel bucket pubblico `campus-maps` di Storage; caricarle spetta agli admin.
- **Gli edifici veri del campus scientifico** (Alfa…Eta, Residenza) e la sua mappa arrivano da una migrazione, non dal seed: sono dati reali e devono arrivare anche in cloud.
- **Nella home la mappa è piccola** ed è un unico pulsante che apre la mappa grande (`/map`): due dita per ingrandire, un dito per spostarsi, doppio tocco per zoomare. I gesti usano Gesture Handler 3 e Reanimated, già installati; i pin restano della stessa misura mentre si ingrandisce.
- **Toccando un pin** si apre l'edificio (`/building/[id]`) con tutti i suoi luoghi.
- **MapLibre è stato tolto** (dipendenza, plugin in `app.json` e componente). La colonna `buildings.location` e la vista `building_locations` restano nel database: non danno fastidio e serviranno se un giorno vorremo le indicazioni stradali.

## Alternative considerate

- **Tenere MapLibre e aggiungere i nomi degli edifici:** richiede comunque una development build e una mappa vettoriale curata da noi; molto più lavoro per un risultato meno leggibile.
- **Immagini e pin dentro l'app** (in `assets/` e in un file TypeScript): più semplice, ma ogni nuova mappa o pin spostato richiede una nuova versione dell'app.
- **Pin disegnati direttamente nell'immagine:** niente codice per i pin, ma non si possono toccare, non si adattano allo zoom e cambiare un nome vuol dire ridisegnare la mappa.

## Conseguenze

- La mappa funziona anche in **Expo Go**.
- **Nuovo campus o nuova mappa:** caricare le immagini nel bucket `campus-maps` (in locale: cartella `supabase/storage/campus-maps` e `supabase seed buckets`; in cloud: `supabase seed buckets --linked` o lo Studio) e scrivere percorsi, dimensioni e posizioni dei pin con una migrazione.
- Le immagini sono in cache sul telefono (`expo-image`): se si sostituisce una mappa tenendo lo stesso nome file, i telefoni possono mostrare la vecchia per un po'. Meglio un nome nuovo (es. `light-v2.png`) e aggiornare il percorso.
