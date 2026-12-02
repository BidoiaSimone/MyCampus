import type { ReactNode } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { FontSize, Fonts, Spacing } from '@/theme';

type OptionListProps<T> = {
  /** Qualcosa da mostrare sopra il titolo, ad esempio la foto di un edificio. */
  media?: ReactNode;
  heading: string;
  hint?: string;
  items: T[];
  keyOf: (item: T) => string;
  renderItem: (item: T) => ReactNode;
};

/** Schermata tipo della ricerca guidata: una domanda e una lista di scelte. */
export function OptionList<T>({ media, heading, hint, items, keyOf, renderItem }: OptionListProps<T>) {
  const theme = useTheme();

  return (
    <FlatList
      data={items}
      keyExtractor={keyOf}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {media ? <View style={styles.media}>{media}</View> : null}
          <Text style={[styles.heading, { color: theme.text }]}>{heading}</Text>
          {hint ? <Text style={[styles.hint, { color: theme.textSecondary }]}>{hint}</Text> : null}
        </View>
      }
      renderItem={({ item }) => <>{renderItem(item)}</>}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.md,
  },
  header: {
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  media: {
    marginBottom: Spacing.sm,
  },
  heading: {
    fontSize: FontSize.hero,
    fontFamily: Fonts.bold,
  },
  hint: {
    fontSize: FontSize.body,
    fontFamily: Fonts.regular,
  },
  separator: {
    height: Spacing.sm,
  },
});
