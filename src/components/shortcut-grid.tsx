import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import type { Category } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

type ShortcutGridProps = {
  /** `undefined` mentre le categorie si caricano. */
  categories: Category[] | undefined;
  onPress: (category: Category) => void;
};

const COLUMNS = 2;

/** Divide la lista in righe da `size` elementi. */
function rowsOf<T>(items: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

/**
 * Le scorciatoie della home: bottoni tonali in griglia 2×2, ognuno apre la ricerca guidata
 * già sulla sua categoria.
 */
export function ShortcutGrid({ categories, onPress }: ShortcutGridProps) {
  const theme = useTheme();

  if (!categories) {
    return (
      <View className="gap-2">
        {[0, 1].map((row) => (
          <View key={row} className="flex-row gap-2">
            {[0, 1].map((cell) => (
              <Skeleton key={cell} className="h-12 flex-1 rounded-2xl" />
            ))}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View className="gap-2">
      {rowsOf(categories, COLUMNS).map((row, index) => (
        <View key={index} className="flex-row gap-2">
          {row.map((category) => (
            <AnimatedPressable
              key={category.id}
              accessibilityRole="button"
              accessibilityLabel={category.label_en}
              accessibilityHint="Opens the guided search on this"
              pressScale={0.97}
              onPress={() => onPress(category)}
              className="h-12 flex-1 flex-row items-center gap-2.5 rounded-2xl bg-tonal px-3">
              <CategoryIcon name={category.icon} color={theme.primary} size={20} />
              <Typography type="small" numberOfLines={1} className="shrink">
                {category.label_en}
              </Typography>
            </AnimatedPressable>
          ))}
          {/* Riga incompleta: uno spazio vuoto tiene il bottone largo metà, come gli altri. */}
          {row.length < COLUMNS ? <View className="flex-1" /> : null}
        </View>
      ))}
    </View>
  );
}
