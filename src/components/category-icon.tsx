import {
  Bike,
  BookCopy,
  BookOpenText,
  BriefcaseBusiness,
  CanSoda,
  Cigarette,
  Croissant,
  Elevator,
  FireExtinguisher,
  FolderOpen,
  GlassWater,
  HeartPulse,
  Info,
  LibraryBig,
  MapPin,
  Microwave,
  Presentation,
  Printer,
  Recycle,
  Sandwich,
  Sofa,
  SquareParking,
  Toilet,
  Trees,
  Utensils,
  type LucideIcon,
} from 'lucide-react-native';
import { createElement } from 'react';

/**
 * Le icone Lucide che una categoria può usare, per nome (colonna `categories.icon`).
 * Sono importate una per una, così l'app non si porta dietro tutte le icone di Lucide.
 * Nuova categoria con un'icona nuova: aggiungila qui, con lo stesso nome del sito
 * (https://lucide.dev/icons), e salva quel nome nel database.
 */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  presentation: Presentation,
  'book-open-text': BookOpenText,
  'library-big': LibraryBig,
  'briefcase-business': BriefcaseBusiness,
  'folder-open': FolderOpen,
  info: Info,
  printer: Printer,
  'book-copy': BookCopy,
  utensils: Utensils,
  croissant: Croissant,
  'can-soda': CanSoda,
  microwave: Microwave,
  sandwich: Sandwich,
  'glass-water': GlassWater,
  toilet: Toilet,
  elevator: Elevator,
  recycle: Recycle,
  trees: Trees,
  sofa: Sofa,
  cigarette: Cigarette,
  bike: Bike,
  'square-parking': SquareParking,
  'heart-pulse': HeartPulse,
  'fire-extinguisher': FireExtinguisher,
  'map-pin': MapPin,
};

/** L'icona per un nome; senza nome, o con un nome non in elenco, quella generica. */
export function categoryIcon(name: string | null | undefined): LucideIcon {
  return (name && CATEGORY_ICONS[name]) || MapPin;
}

type CategoryIconProps = {
  /** Il nome salvato in `categories.icon`. */
  name: string | null | undefined;
  color: string;
  size?: number;
};

/** L'icona di una categoria: decorativa, il nome della categoria è sempre scritto accanto. */
export function CategoryIcon({ name, color, size = 22 }: CategoryIconProps) {
  // createElement e non <Icon />: l'icona è sempre una di quelle in CATEGORY_ICONS,
  // non un componente creato a ogni render.
  return createElement(categoryIcon(name), {
    size,
    color,
    strokeWidth: 1.75,
    accessible: false,
    importantForAccessibility: 'no',
  });
}
