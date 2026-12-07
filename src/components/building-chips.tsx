import { MapPin as MapPinIcon } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import type { MapPin } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type BuildingChipsProps = {
  pins: MapPin[];
  selectedId: string | null;
  onSelect: (pin: MapPin) => void;
};

/**
 * Sotto la mappa grande: una riga di edifici da scorrere, con sopra una scritta che la spiega.
 * Toccandone uno la mappa ci va sopra (la mappa non si ingrandisce: così si trovano lo stesso).
 * Ogni edificio ha il pallino nel colore del suo pin; quello scelto diventa giallo.
 */
export function BuildingChips({ pins, selectedId, onSelect }: BuildingChipsProps) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const sorted = [...pins].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <View style={styles.wrap}>
      <View style={styles.caption}>
        <MapPinIcon size={14} color={theme.mapHeroMuted} strokeWidth={2} />
        <Text style={[styles.captionText, { color: theme.mapHeroMuted }]}>
          Tap a building to find it on the map
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {sorted.map((pin) => {
          const selected = pin.buildingId === selectedId;
          const dot = (dark ? pin.colorDark : pin.colorLight) ?? theme.onMapChip;
          return (
            <AnimatedPressable
              key={pin.buildingId}
              accessibilityRole="button"
              accessibilityLabel={pin.name}
              accessibilityHint="Moves the map to this building"
              accessibilityState={{ selected }}
              pressScale={0.96}
              onPress={() => onSelect(pin)}
              style={[
                styles.chip,
                { backgroundColor: selected ? theme.mapChipActive : theme.mapChip },
              ]}>
              <View style={[styles.dot, { backgroundColor: dot, borderColor: theme.onMapChip }]} />
              <Text
                numberOfLines={1}
                style={[
                  styles.chipText,
                  { color: selected ? theme.onMapChipActive : theme.onMapChip },
                ]}>
                {pin.name}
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
