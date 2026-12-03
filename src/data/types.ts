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
  floor: number | null;
  description: string | null;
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

/** Un piano di un edificio (tabella `building_floors`). */
export type BuildingFloor = {
  /** 0 = piano terra, -1 = interrato. */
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
  /** I piani dal più basso. */
  floors: BuildingFloor[];
  /** I luoghi dal piano più basso (quelli all'aperto, senza piano, per primi). */
  places: PlaceWithCategory[];
};
