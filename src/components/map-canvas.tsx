import { Image } from 'expo-image';
import { StyleSheet, useColorScheme, View } from 'react-native';

import { MapPin } from '@/components/map-pin';
import type { CampusMap, MapPin as MapPinData } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import type { Size } from '@/utils/map-layout';

type MapCanvasProps = {
  map: CampusMap;
  /** Quanto è grande la pianta sullo schermo, in punti (stesso rapporto dell'immagine). */
  size: Size;
  pinSize?: 'sm' | 'md';
  /** L'edificio da evidenziare (mappa grande): il suo pin si ingrandisce col bordo colorato. */
  selectedId?: string | null;
  onPinPress?: (pin: MapPinData) => void;
};

/** La pianta del campus (chiara o scura secondo il tema) con sopra i pin degli edifici. */
export function MapCanvas({ map, size, pinSize = 'md', selectedId = null, onPinPress }: MapCanvasProps) {
  const dark = useColorScheme() === 'dark';
  const theme = useTheme();
  const uri = dark && map.darkUrl ? map.darkUrl : map.lightUrl;

  return (
    <View style={size}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="fill"
        transition={150}
        accessibilityLabel={`Map of ${map.name}`}
      />
      {map.pins.map((pin) => (
        <MapPin
          key={pin.buildingId}
          label={pin.label}
          name={pin.name}
          color={(dark ? pin.colorDark : pin.colorLight) ?? theme.text}
          x={pin.x * size.width}
          y={pin.y * size.height}
          size={pinSize}
          selected={pin.buildingId === selectedId}
          onPress={onPinPress ? () => onPinPress(pin) : undefined}
        />
      ))}
    </View>
  );
}
