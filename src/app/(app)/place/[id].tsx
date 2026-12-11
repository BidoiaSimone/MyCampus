import { useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AsyncView } from '@/components/async-view';
import { CategoryIcon } from '@/components/category-icon';
import { VerifiedBadge } from '@/components/verified-badge';
import { fetchPlace } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { FontSize, Fonts, Radius, Spacing } from '@/theme';
import { shortDate } from '@/utils/event-time';
import { placeFloorName } from '@/utils/format-floor';

/**
 * Scheda di un luogo. Sotto il nome si vede se un moderatore l'ha controllato di persona:
 * i luoghi non ancora verificati si mostrano lo stesso, con l'avviso.
 */
export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = useAsync(() => fetchPlace(id), [id]);
  const theme = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: place.data?.name ?? '' }} />
      <AsyncView {...place}>
        {(p) => (
          <ScrollView contentContainerStyle={styles.content}>
            <View style={[styles.badge, { backgroundColor: theme.accent }]}>
              <CategoryIcon name={p.category.icon} color={theme.onAccent} size={16} />
              <Text style={[styles.badgeText, { color: theme.onAccent }]}>
                {p.category.label_en}
              </Text>
            </View>
            <Text style={[styles.title, { color: theme.text }]}>{p.name}</Text>
            <View style={styles.verified}>
              <VerifiedBadge verified={p.is_verified} size="large" />
              <Text style={[styles.verifiedText, { color: theme.textSecondary }]}>
                {p.is_verified
                  ? `A moderator checked it on site${
                      p.verified_at ? ` on ${shortDate(new Date(p.verified_at))}` : ''
                    }.`
                  : 'A moderator hasn’t checked it on site yet, so some details may be wrong.'}
              </Text>
            </View>

            <View style={[styles.box, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Row label="Building" value={p.building.name} />
              <Row label="Floor" value={placeFloorName(p)} />
              <Row label="Room" value={p.room_code} />
            </View>

            {p.description ? (
              <Text style={[styles.description, { color: theme.text }]}>{p.description}</Text>
            ) : null}
          </ScrollView>
        )}
      </AsyncView>
    </>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  const theme = useTheme();
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
  },
  badgeText: {
    fontSize: FontSize.small,
    fontFamily: Fonts.semibold,
  },
  title: {
    fontSize: FontSize.hero,
    fontFamily: Fonts.bold,
  },
  verified: {
    gap: Spacing.xs,
  },
  verifiedText: {
    fontSize: FontSize.small,
    fontFamily: Fonts.regular,
    lineHeight: 20,
  },
  box: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  label: {
    fontSize: FontSize.body,
    fontFamily: Fonts.regular,
  },
  value: {
    fontSize: FontSize.body,
    fontFamily: Fonts.semibold,
    flexShrink: 1,
    textAlign: 'right',
  },
  description: {
    fontSize: FontSize.body,
    fontFamily: Fonts.regular,
    lineHeight: 24,
  },
});
