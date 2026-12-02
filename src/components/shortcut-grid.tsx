import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import type { Category } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { rowsOf } from '@/utils/rows-of';

type ShortcutGridProps = {
  /** `undefined` mentre le categorie si caricano. */
  categories: Category[] | undefined;
  onPress: (category: Category) => void;
  /**
   * `tonal`: bottoni indaco tenue (home). `accent`: gialli e un po' più alti, le "Most asked"
   * della ricerca guidata.
   */
  tone?: 'tonal' | 'accent';
  accessibilityHint?: string;
};

const COLUMNS = 2;

/**
 * Le quattro scorciatoie: bottoni in griglia 2×2, ognuno apre la ricerca guidata già sulla sua
 * categoria. Nella home sono tonali, in cima alla ricerca sono gialle.
 */
export function ShortcutGrid({
  categories,
  onPress,
  tone = 'tonal',
  accessibilityHint = 'Opens the guided search on this',
}: ShortcutGridProps) {
  const theme = useTheme();
  const accent = tone === 'accent';
  const height = accent ? 'h-14' : 'h-12';

  if (!categories) {
    return (
      <View className="gap-2">
        {[0, 1].map((row) => (
          <View key={row} className="flex-row gap-2">
            {[0, 1].map((cell) => (
              <Skeleton key={cell} className={`${height} flex-1 rounded-2xl`} />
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
              accessibilityHint={accessibilityHint}
              pressScale={0.97}
              onPress={() => onPress(category)}
              className={`${height} flex-1 flex-row items-center gap-2.5 rounded-2xl px-3 ${
                accent ? 'bg-sunflower' : 'bg-tonal'
              }`}>
              <CategoryIcon
                name={category.icon}
                color={accent ? theme.onAccent : theme.primary}
                size={20}
              />
              <Typography
                type="small"
                weight={accent ? 'semibold' : undefined}
                numberOfLines={1}
                className={accent ? 'shrink text-sunflower-foreground' : 'shrink'}>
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
