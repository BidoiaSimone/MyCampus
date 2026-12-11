import { CalendarDays } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import type { CampusNews } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { timeAgo } from '@/utils/event-time';
import { isNewsOver, newsDateLabel, newsPlace } from '@/utils/news-date';

type NewsCardProps = {
  news: CampusNews;
  now: Date;
  onPress: () => void;
};

/**
 * Una news nell'elenco: in alto i giorni (etichetta gialla tenue, grigia se sono passati) e
 * quando è stata pubblicata; poi titolo, l'inizio della descrizione e il luogo.
 */
export function NewsCard({ news, now, onPress }: NewsCardProps) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const days = newsDateLabel(news, now, true);
  const over = isNewsOver(news, now);
  const posted = timeAgo(new Date(news.createdAt), now);
  const place = newsPlace(news);
  const dot = (dark ? news.building?.colorDark : news.building?.colorLight) ?? theme.textSecondary;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={[news.title, days, place, `posted ${posted}`].filter(Boolean).join(', ')}
      accessibilityHint="Opens the news"
      pressScale={0.98}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.eventCard }]}>
      <View style={styles.top}>
        {days ? (
          <View
            style={[styles.days, { backgroundColor: over ? theme.tonal : theme.eventPending }]}>
            <CalendarDays
              size={14}
              color={over ? theme.textSecondary : theme.noticeIcon}
              strokeWidth={2.25}
            />
            <Text
              style={[
                styles.daysText,
                { color: over ? theme.textSecondary : theme.onEventPending },
              ]}>
              {days}
            </Text>
          </View>
        ) : (
          <View style={styles.spacer} />
        )}
        <Text style={[styles.posted, { color: theme.textSecondary }]}>{capitalize(posted)}</Text>
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{news.title}</Text>
      <Text numberOfLines={2} style={[styles.description, { color: theme.textSecondary }]}>
        {news.description}
      </Text>
      {place ? (
        <View style={styles.place}>
          <View style={[styles.dot, { backgroundColor: dot }]} />
          <Text numberOfLines={1} style={[styles.placeText, { color: theme.textSecondary }]}>
            {place}
          </Text>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  spacer: {
    flex: 1,
  },
  days: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
  },
  daysText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  posted: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 21,
  },
  description: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  placeText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
});
