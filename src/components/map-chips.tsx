import { MapPin as MapPinIcon } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Una voce della riga: un edificio sulla mappa o un luogo sulla piantina. */
export type MapChip = {
  id: string;
  name: string;
  /** Il colore del pallino. */
  dot: string;
};

type MapChipsProps = {
  /** La riga che spiega la riga, es. 'Tap a building to find it on the map'. */
  caption: string;
  /** Per lo screen reader, es. 'Moves the map to this building'. */
  hint: string;
  items: MapChip[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/**
 * Sotto una pianta a tutto schermo: una riga di voci da scorrere, con sopra una scritta che la
 * spiega. Toccandone una la pianta ci va sopra (non si ingrandisce: così si trovano lo stesso).
 * Ogni voce ha il suo pallino colorato; quella scelta diventa gialla.
 */
export function MapChips({ caption, hint, items, selectedId, onSelect }: MapChipsProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <View style={styles.caption}>
        <MapPinIcon size={14} color={theme.mapHeroMuted} strokeWidth={2} />
        <Text numberOfLines={1} style={[styles.captionText, { color: theme.mapHeroMuted }]}>
          {caption}
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {items.map((item) => {
          const selected = item.id === selectedId;
          return (
            <AnimatedPressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              accessibilityHint={hint}
              accessibilityState={{ selected }}
              pressScale={0.96}
              onPress={() => onSelect(item.id)}
              style={[
                styles.chip,
                { backgroundColor: selected ? theme.mapChipActive : theme.mapChip },
              ]}>
              <View
                style={[styles.dot, { backgroundColor: item.dot, borderColor: theme.onMapChip }]}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.chipText,
                  { color: selected ? theme.onMapChipActive : theme.onMapChip },
                ]}>
                {item.name}
              </Text>
            </AnimatedPressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
  },
  captionText: {
    flexShrink: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  row: {
    gap: 8,
    paddingHorizontal: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 22,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  chipText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
});
