import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CategoryGrid } from '@/components/category-grid';
import { SearchFilter } from '@/components/search-filter';
import { SEARCH_SHEET_OVERLAP, SearchHero } from '@/components/search-hero';
import { ShortcutGrid } from '@/components/shortcut-grid';
import { fetchCategories } from '@/data/places';
import type { Category } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { filterCategories, groupCategories } from '@/utils/category-groups';
import { HOME_SHORTCUTS, pickShortcutCategories } from '@/utils/shortcuts';

/**
 * Ricerca guidata, passo 1: cosa ti serve?
 * Blocco indaco con il titolo giallo; sotto, le quattro "Most asked" in giallo (le stesse della
 * home) e tutti gli altri servizi divisi per gruppi. In fondo, dove arriva il pollice, il campo
 * violaceo che filtra l'elenco mentre scrivi.
 */
export default function CategoriesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const categories = useAsync(fetchCategories, []);
  const [query, setQuery] = useState('');

  const open = (category: Category) =>
    router.push({ pathname: '/search/[category]', params: { category: category.id } });

  return (
    <View style={[styles.screen, { backgroundColor: theme.searchHero }]}>
      <SearchHero
        step={1}
        title="What do you need?"
        hint="Pick a service and we'll show you where to find it."
        onBack={() => router.back()}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.sheet, { backgroundColor: theme.searchSheet }]}>
        <View style={styles.list}>
          <AsyncView {...categories} isEmpty={(items) => items.length === 0}>
            {(items) => <Choices items={items} query={query} onPress={open} />}
          </AsyncView>
        </View>
        <View style={[styles.filter, { paddingBottom: insets.bottom + 12 }]}>
          <SearchFilter value={query} onChangeText={setQuery} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

type ChoicesProps = {
  items: Category[];
  query: string;
  onPress: (category: Category) => void;
};

/** Senza filtro: Most asked e gruppi. Con un filtro: solo i servizi che corrispondono. */
function Choices({ items, query, onPress }: ChoicesProps) {
  const theme = useTheme();
  const filtering = query.trim().length > 0;

  let content: ReactNode;
  if (filtering) {
    const matches = filterCategories(items, query);
    content =
      matches.length > 0 ? (
        <Section title="Results">
          <CategoryGrid categories={matches} onPress={onPress} />
        </Section>
      ) : (
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          No service matches “{query.trim()}”.
        </Text>
      );
  } else {
    const mostAsked = pickShortcutCategories(HOME_SHORTCUTS, items);
    const groups = groupCategories(
      items,
      mostAsked.map((category) => category.id),
    );
    content = (
      <>
        {mostAsked.length > 0 ? (
          <Section title="Most asked">
            <ShortcutGrid
              tone="accent"
              categories={mostAsked}
              onPress={onPress}
              accessibilityHint="Shows the buildings that have it"
            />
          </Section>
        ) : null}
        {groups.map((group) => (
          <Section key={group.title} title={group.title}>
            <CategoryGrid categories={group.categories} onPress={onPress} />
          </Section>
        ))}
      </>
    );
  }

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={styles.content}>
      {content}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.label, { color: theme.textSecondary }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    marginTop: -SEARCH_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  list: {
    flex: 1,
  },
  content: {
    gap: 22,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 16,
  },
  section: {
    gap: 10,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  empty: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    textAlign: 'center',
    paddingTop: 24,
  },
  filter: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});
