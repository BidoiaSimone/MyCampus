import { router } from 'expo-router';
import { Newspaper, Plus } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { EVENTS_SHEET_OVERLAP, EventsHero } from '@/components/events-hero';
import { NewsCard } from '@/components/news-card';
import { fetchCampuses } from '@/data/campuses';
import { fetchNews } from '@/data/news';
import type { CampusNews } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { daysBetween } from '@/utils/event-time';
import { canPostNews } from '@/utils/roles';

/** Le news pubblicate negli ultimi giorni stanno sotto "This week", le altre sotto "Earlier". */
const RECENT_DAYS = 7;

/**
 * Pagina News: come gli Eventi, il blocco indaco col titolo giallo e sotto le card, dalla news
 * più recente. Le leggono tutti; il bottone giallo "Post news" lo vedono solo moderatori e
 * admin (e il database lo controlla comunque).
 */
export default function NewsScreen() {
  const theme = useTheme();
  const { profile } = useProfile();
  const campusId = profile?.campus_id ?? '';
  const campuses = useAsync(fetchCampuses, []);
  const campusName = campuses.data?.find((campus) => campus.id === campusId)?.name;
  const canPost = canPostNews(profile?.role);

  const news = useAsync(
    () => (campusId ? fetchNews(campusId) : Promise.resolve([])),
    [campusId],
  );
  useRefreshOnFocus(news.retry);

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      <EventsHero overline={campusName} title="News" onBack={() => router.back()} />

      <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>
        {campusId ? (
          <AsyncView {...news}>
            {(items) => <NewsList items={items} canPost={canPost} />}
          </AsyncView>
        ) : (
          <Text style={[styles.empty, styles.noCampus, { color: theme.textSecondary }]}>
            Choose your campus in the profile to see its news.
          </Text>
        )}
      </View>

      {campusId && canPost ? <PostNewsButton /> : null}
    </View>
  );
}

function NewsList({ items, canPost }: { items: CampusNews[]; canPost: boolean }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const now = new Date();
  const recent = items.filter((item) => daysBetween(new Date(item.createdAt), now) < RECENT_DAYS);
  const earlier = items.filter((item) => !recent.includes(item));
  const open = (id: string) => router.push({ pathname: '/news/[id]', params: { id } });

  if (items.length === 0) {
    return (
      <View style={styles.nothing}>
        <Newspaper size={28} color={theme.textSecondary} strokeWidth={1.75} />
        <Text style={[styles.nothingTitle, { color: theme.text }]}>No news yet</Text>
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          {canPost
            ? 'Post the first one with “Post news”.'
            : 'The campus moderators post news here.'}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + (canPost ? 96 : 24) },
      ]}>
      {[
        { title: 'This week', list: recent },
        { title: 'Earlier', list: earlier },
      ]
        .filter((group) => group.list.length > 0)
        .map((group) => (
          <View key={group.title} style={styles.group}>
            <Text
              accessibilityRole="header"
              style={[styles.groupTitle, { color: theme.textSecondary }]}>
              {group.title}
            </Text>
            {group.list.map((item) => (
              <NewsCard key={item.id} news={item} now={now} onPress={() => open(item.id)} />
            ))}
          </View>
        ))}
    </ScrollView>
  );
}

function PostNewsButton() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="Post news"
      accessibilityHint="Write a news; everyone on the campus sees it right away"
      pressScale={0.95}
      onPress={() => router.push('/news/new')}
      style={[
        styles.fab,
        {
          bottom: insets.bottom + 16,
          backgroundColor: theme.eventFab,
          shadowColor: theme.eventFabShadow,
        },
      ]}>
      <Plus size={22} color={theme.onEventFab} strokeWidth={2.5} />
      <Text style={[styles.fabText, { color: theme.onEventFab }]}>Post news</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    marginTop: -EVENTS_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  content: {
    gap: 22,
    paddingHorizontal: 16,
    paddingTop: 22,
  },
  group: {
    gap: 10,
  },
  groupTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  nothing: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  nothingTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 16,
    textAlign: 'center',
  },
  empty: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    padding: 24,
    paddingTop: 0,
  },
  noCampus: {
    paddingTop: 32,
  },
  fab: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 56,
    paddingLeft: 18,
    paddingRight: 22,
    borderRadius: 28,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  fabText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
});
