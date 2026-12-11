import {
  BookOpenText,
  Building2,
  Croissant,
  FolderOpen,
  HeartPulse,
  MapPin,
  Trees,
  type LucideIcon,
} from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { createElement } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Un filtro: 'All' oppure un gruppo della ricerca guidata, con quanti luoghi ha. */
export type PlaceChip = {
  key: string;
  title: string;
  count: number;
};

/** L'icona di ogni gruppo di `CATEGORY_GROUPS` (per titolo); 'All' non ne ha. */
const GROUP_ICONS: Record<string, LucideIcon> = {
  Study: BookOpenText,
  'Student services': FolderOpen,
  'Food & drinks': Croissant,
  'In the building': Building2,
  'Outdoors & relax': Trees,
  Safety: HeartPulse,
};

type PlaceChipsProps = {
  chips: readonly PlaceChip[];
  selected: string;
  onSelect: (key: string) => void;
};

/** La fila di filtri della pagina del piano, che scorre di lato: quello scelto è indaco. */
export function PlaceChips({ chips, selected, onSelect }: PlaceChipsProps) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {chips.map((chip) => {
        const active = chip.key === selected;
        const color = active ? theme.onPlaceChipActive : theme.onPlaceChip;
        const icon = chip.key === 'all' ? null : (GROUP_ICONS[chip.title] ?? MapPin);
        return (
          <AnimatedPressable
            key={chip.key}
            accessibilityRole="button"
            accessibilityLabel={`${chip.title}, ${chip.count}`}
            accessibilityState={{ selected: active }}
            pressScale={0.95}
            onPress={() => onSelect(chip.key)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? theme.placeChipActive : theme.placeChip,
                shadowColor: theme.placeCardShadow,
                shadowOpacity: active ? 0.2 : 0.08,
              },
            ]}>
            {icon ? createElement(icon, { size: 15, color, strokeWidth: 2 }) : null}
            <Text style={[styles.title, { color }]}>{chip.title}</Text>
            <Text style={[styles.count, { color }]}>{chip.count}</Text>
          </AnimatedPressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  chip: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  title: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  count: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    opacity: 0.7,
  },
});
