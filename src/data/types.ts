// Tipi scritti a mano, allineati a supabase/migrations.
// Quando lo schema cresce, generateli con: bun run db:types

export type UserRole = 'student' | 'moderator' | 'admin';

/** Il profilo di chi ha fatto l'accesso (tabella `profiles`, creato dal database alla registrazione). */
export type Profile = {
  id: string;
  display_name: string | null;
  language: 'en' | 'it';
  notify_by_email: boolean;
  role: UserRole;
  /** Il campus scelto dal profilo; `null` finché l'utente non ne sceglie uno. */
  campus_id: string | null;
};

/** Le modifiche che l'utente può fare al proprio profilo (le colonne con `grant update`). */
export type ProfileChanges = Partial<
  Pick<Profile, 'display_name' | 'language' | 'notify_by_email' | 'campus_id'>
>;

export type Campus = {
  id: string;
  name: string;
  address: string | null;
};

export type Category = {
  id: string;
  label_en: string;
  label_it: string;
  /** Nome di un'icona Lucide in kebab-case (es. 'microwave'); `null` = icona generica. */
  icon: string | null;
  sort_order: number;
};

export type Building = {
  id: string;
  name: string;
  address: string | null;
};

export type Place = {
  id: string;
  category_id: string;
  building_id: string;
  name: string;
  room_code: string | null;
  /** Il livello del piano (0 = piano terra); `null` = all'aperto. Lo ricava il database da `floor_id`. */
  floor: number | null;
  /** Il piano su cui sta (`building_floors.id`): due piani possono avere lo stesso livello. */
  floor_id: number | null;
  /** Il nome del piano sui cartelli, es. 'BAS 0'; `null` = all'aperto. */
  building_floor: { label: string | null } | null;
  description: string | null;
  /** `true`: un moderatore l'ha controllato di persona (verify_place). */
  is_verified: boolean;
  /** Quando è stato controllato (ISO); `null` se non lo è ancora. */
  verified_at: string | null;
};

/** Un luogo con il nome del suo edificio (passo 3 della ricerca, anche con tutti gli edifici). */
export type PlaceInBuilding = Place & {
  building: Pick<Building, 'id' | 'name'>;
};

/** Un edificio nel passo 2 della ricerca guidata, con i piani dei luoghi di quella categoria. */
export type BuildingHit = Building & {
  /** Il testo corto del pin sulla mappa, es. 'GAMMA'. */
  label: string | null;
  /** Colore del nome sul pin, tema chiaro e scuro; `null` = colore del testo normale. */
  colorLight: string | null;
  colorDark: string | null;
  /** `null`: l'edificio non ha ancora una foto. */
  photoUrl: string | null;
  /** Un elemento per ogni luogo della categoria: il suo piano (`null` = all'aperto). */
  floors: (number | null)[];
};

export type PlaceWithRelations = Place & {
  building: Pick<Building, 'id' | 'name'>;
  category: Pick<Category, 'id' | 'label_en' | 'icon'>;
};

/** Un pin sulla mappa del campus: la punta sta in (x, y), frazioni 0–1 dell'immagine. */
export type MapPin = {
  buildingId: string;
  name: string;
  /** Il testo corto sul pin, es. 'GAMMA'. */
  label: string;
  x: number;
  y: number;
  /** Colore del testo sul vetro chiaro e su quello scuro; `null` = colore del testo normale. */
  colorLight: string | null;
  colorDark: string | null;
};

/** La pianta di un campus con i pin degli edifici. */
export type CampusMap = {
  campusId: string;
  name: string;
  lightUrl: string;
  /** `null`: anche con il tema scuro si usa l'immagine chiara. */
  darkUrl: string | null;
  /** Dimensioni dell'immagine in pixel: danno il rapporto d'aspetto. */
  size: { width: number; height: number };
  pins: MapPin[];
};

/** Un luogo con la sua categoria, per la schermata di un edificio. */
export type PlaceWithCategory = Place & {
  category: Pick<Category, 'id' | 'label_en' | 'icon' | 'sort_order'>;
};

/** La piantina di un piano (immagine chiara e, se c'è, scura), come la mappa del campus. */
export type FloorPlan = {
  lightUrl: string;
  /** `null`: anche con il tema scuro si usa l'immagine chiara. */
  darkUrl: string | null;
  /** Dimensioni dell'immagine in pixel: danno il rapporto d'aspetto. */
  size: { width: number; height: number };
};

/** Un punto sulla piantina: frazioni 0–1 di larghezza e altezza dell'immagine. */
export type PlanSpot = { x: number; y: number };

/** Un piano di un edificio (tabella `building_floors`). */
export type BuildingFloor = {
  id: number;
  /** 0 = piano terra, -1 = interrato. Più piani possono avere lo stesso livello (es. 'Alfa 0' e 'BAS 0'). */
  level: number;
  /** Come lo chiamano i cartelli, es. 'ZETA B'; `null` = si usa il numero. */
  label: string | null;
};

export type BuildingWithPlaces = Building & {
  /** Il testo corto del pin sulla mappa, es. 'GAMMA'. */
  label: string | null;
  /** Colore del nome sul pin, tema chiaro e scuro; `null` = colore del testo normale. */
  colorLight: string | null;
  colorDark: string | null;
  /** Il campus dell'edificio: il nome e l'indirizzo (usato se l'edificio non ne ha uno suo). */
  campusName: string;
  campusAddress: string | null;
  /** URL pubblico della foto dell'edificio; `null` se non ce l'ha ancora. */
  photoUrl: string | null;
  /** I piani dal più basso (a parità di livello, per nome). */
  floors: BuildingFloor[];
  /** I luoghi dal piano più basso (quelli all'aperto, senza piano, per primi). */
  places: PlaceWithCategory[];
};

/** L'edificio di un evento, con il colore del suo pin per il pallino accanto al nome. */
export type EventBuilding = {
  id: string;
  name: string;
  colorLight: string | null;
  colorDark: string | null;
};

/** Un evento del campus (tabella `events`). Le date sono stringhe ISO, come le dà Supabase. */
export type CampusEvent = {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  /** `null`: si sa solo quando comincia. */
  endsAt: string | null;
  /** Il punto preciso scritto a mano, es. 'Atrium'; `null` se non c'è. */
  spot: string | null;
  /** `false`: è una proposta che un moderatore deve ancora approvare. */
  isPublished: boolean;
  /** `null`: l'evento riguarda tutto il campus. */
  building: EventBuilding | null;
};

/** Quello che serve per proporre un evento (modulo "New event"). */
export type NewEvent = {
  campusId: string;
  title: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date | null;
  /** `null`: tutto il campus. */
  buildingId: string | null;
  spot: string | null;
};

/** Un luogo nuovo da controllare di persona (revisione dei moderatori). */
export type ReviewPlace = {
  id: string;
  name: string;
  roomCode: string | null;
  floor: number | null;
  description: string | null;
  /** Quando è stato inserito (ISO). */
  createdAt: string;
  /** Il nome di chi l'ha inserito, se si sa. */
  enteredBy: string | null;
  /** L'ha inserito chi guarda: non può verificarlo lui (quattro occhi). */
  enteredByMe: boolean;
  category: { id: string; label: string; icon: string | null } | null;
  building: EventBuilding;
};

/** Un evento proposto da approvare (revisione dei moderatori). */
export type ReviewEvent = CampusEvent & {
  /** Quando è stato proposto (ISO). */
  createdAt: string;
  /** Il nome di chi l'ha proposto, se si sa. */
  proposedBy: string | null;
};

/**
 * Una news del campus (tabella `news`): la scrivono i moderatori, la leggono tutti.
 * Luogo e data sono facoltativi; i giorni sono stringhe 'YYYY-MM-DD', come le dà Supabase.
 */
export type CampusNews = {
  id: string;
  title: string;
  description: string;
  /** `null`: la news non riguarda un edificio preciso. */
  building: EventBuilding | null;
  /** Il punto preciso nell'edificio, es. 'Library, ground floor'. */
  spot: string | null;
  /** Il giorno, o il primo giorno; `null`: la news non ha una data. */
  startsOn: string | null;
  /** L'ultimo giorno, per le news di più giorni; `null`: un giorno solo (o nessuno). */
  endsOn: string | null;
  /** Quando è stata pubblicata (ISO). */
  createdAt: string;
};

/** Quello che serve per pubblicare una news (modulo "Post news", solo moderatori). */
export type NewNews = {
  campusId: string;
  title: string;
  description: string;
  buildingId: string | null;
  spot: string | null;
  startsOn: Date | null;
  endsOn: Date | null;
};

/** Un luogo di un piano, con la sua categoria e il punto sulla piantina (se c'è). */
export type FloorPlace = PlaceWithCategory & {
  spot: PlanSpot | null;
};

/** Un piano con il suo edificio, la piantina e i suoi luoghi (pagina del piano). */
export type FloorWithPlaces = BuildingFloor & {
  building: {
    id: string;
    name: string;
    /** Il testo corto del pin sulla mappa, es. 'ALFA'. */
    label: string | null;
    colorLight: string | null;
    colorDark: string | null;
  };
  /** `null`: il piano non ha ancora una piantina. */
  plan: FloorPlan | null;
  /** In ordine di nome. */
  places: FloorPlace[];
};

/** La scheda di un luogo: edificio, categoria, il suo piano con la piantina e il punto. */
export type PlaceDetail = Omit<PlaceWithRelations, 'building_floor'> & {
  /** `null`: il luogo è all'aperto. */
  building_floor: (BuildingFloor & { plan: FloorPlan | null }) | null;
  /** Dove sta sulla piantina; `null` se non è segnato. */
  spot: PlanSpot | null;
};
