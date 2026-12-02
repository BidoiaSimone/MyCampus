import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import type { Category } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { rowsOf } from '@/utils/rows-of';

type CategoryGridProps = {
  categories: Category[];
  onPress: (category: Category) => void;
};

const COLUMNS = 2;

/** I servizi di un gruppo della ricerca guidata: bottoni bianchi con il bordo, due per riga. */
export function CategoryGrid({ categories, onPress }: CategoryGridProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {rowsOf(categories, COLUMNS).map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((category) => (
            <AnimatedPressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={category.label_en}
              accessibilityHint="Shows the buildings that have it"
              pressScale={0.97}
              onPress={() => onPress(category)}
              style={[
                styles.tile,
                { backgroundColor: theme.searchCard, borderColor: theme.border },
              ]}>
              <CategoryIcon name={category.icon} color={theme.primary} size={18} />
              <Text numberOfLines={1} style={[styles.label, { color: theme.text }]}>
                {category.label_en}
              </Text>
            </AnimatedPressable>
          ))}
          {/* Riga incompleta: uno spazio vuoto tiene il bottone largo metà, come gli altri. */}
          {row.length < COLUMNS ? <View style={styles.spacer} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  label: {
    flexShrink: 1,
    fontFamily: Fonts.medium,
    fontSize: 13,
  },
  spacer: {
    flex: 1,
  },
});
