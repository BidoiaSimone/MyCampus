import { useColorScheme } from 'react-native';

import { MapChips } from '@/components/map-chips';
import type { MapPin } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

type BuildingChipsProps = {
  pins: MapPin[];
  selectedId: string | null;
  onSelect: (pin: MapPin) => void;
};

/**
 * Sotto la mappa grande: gli edifici in ordine di nome, ognuno col pallino nel colore del suo
 * pin. Toccandone uno la mappa ci va sopra.
 */
export function BuildingChips({ pins, selectedId, onSelect }: BuildingChipsProps) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const sorted = [...pins].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <MapChips
      caption="Tap a building to find it on the map"
      hint="Moves the map to this building"
      items={sorted.map((pin) => ({
        id: pin.buildingId,
        name: pin.name,
        dot: (dark ? pin.colorDark : pin.colorLight) ?? theme.onMapChip,
      }))}
      selectedId={selectedId}
      onSelect={(id) => {
        const pin = pins.find((p) => p.buildingId === id);
        if (pin) onSelect(pin);
      }}
    />
  );
}
