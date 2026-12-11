# Ca' Foscari Zattere (CFZ)

Il terzo campus dell'app: un solo edificio, CFZ (Cultural Flow Zone), Dorsoduro 1392,
Fondamenta Zattere. È soprattutto una sede della Biblioteca di Area Linguistica (BALI).

## Cosa c'è già

`supabase/migrations/20261211130000_zattere_campus.sql`, test in
`supabase/tests/database/10_zattere.test.sql`:

- il campus `zattere` e l'edificio `cfz`;
- due piani senza nome (l'app scrive *Ground floor* e *Floor 1*);
- tre luoghi, tutti da verificare: *Tesa 3* al piano terra, *Tesa 3* al primo piano, *Lift*.

Niente mappa: con un edificio solo non serve. CFZ si trova dalla ricerca guidata.

## Da controllare al sopralluogo

- Il nome sul cartello delle due sale di lettura: le fonti dicono solo "CFZ - Tesa 3 Piano Terra"
  e "CFZ - Tesa 3 Primo Piano" (nomi della prenotazione su EasyPlanning). Se il cartello dice
  altro, si corregge con un `update` in una migrazione nuova.
- Se i piani hanno un nome sui cartelli (allora si riempie `label`).
- Dove sono, e come si chiamano sui cartelli:
  - **Aula Tesa 1**, aula didattica da 60 posti, accessibile (https://www.unive.it/pag/10152/);
  - **Tesa 2**, usata anche per eventi;
  - **Tesa 4** e **Learning Commons** (prenotabili su EasyPlanning);
  - **Radio Ca' Foscari**;
  - l'ufficio servizi bibliotecari al piano terra (due gradini all'ingresso);
  - bagni, stampanti, distributori, acqua, DAE (unive ne elenca uno, "DAE CFZ").
- Il primo piano ha due sale lettura, una raggiungibile con l'ascensore e una no: quale?
  Va scritto nella `description` (o in `step_free`).
- Una foto della facciata: `supabase/storage/building-photos/cfz/facciata.jpg`.

Fonti: https://www.unive.it/pag/10150/ (sede), https://www.unive.it/pag/4758/ (piani, sale,
accessibilità), https://www.unive.it/pag/10152/ (aule).
