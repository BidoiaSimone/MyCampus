import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { FontSize, Fonts, Radius, Spacing } from '@/theme';

type OptionCardProps = {
  title: string;
  subtitle?: string | null;
  /**
   * Icona della categoria (nome Lucide, vedi `categories.icon`). Assente: nessuna icona;
   * `null`: icona generica.
   */
  icon?: string | null;
  onPress: () => void;
};

/** Una scelta nella ricerca guidata: categoria, edificio o luogo. */
export function OptionCard({ title, subtitle, icon, onPress }: OptionCardProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.surface, borderColor: pressed ? theme.primary : theme.border },
      ]}>
      {icon !== undefined ? (
        <View style={[styles.iconTile, { backgroundColor: theme.accent }]}>
          <CategoryIcon name={icon} color={theme.onAccent} />
        </View>
      ) : null}
      <View style={styles.texts}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Text style={[styles.chevron, { color: theme.primary }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: FontSize.body,
    fontFamily: Fonts.semibold,
  },
  subtitle: {
    fontSize: FontSize.small,
    fontFamily: Fonts.regular,
  },
  chevron: {
    fontSize: FontSize.title,
    fontFamily: Fonts.semibold,
  },
});
