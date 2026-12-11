import { useLocalSearchParams } from 'expo-router';
import { CalendarDays, MapPin, Newspaper } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import {
  DeleteButton,
  DetailHero,
  DetailSheet,
  DetailTitle,
  InfoCard,
  InfoRow,
  PlaceButtons,
  PlaceValue,
  TextCard,
  detailStyles,
} from '@/components/detail-parts';
import { fetchNewsItem } from '@/data/news';
import type { CampusNews } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { shortDate, timeAgo } from '@/utils/event-time';
import { newsDateLong, newsDateNote } from '@/utils/news-date';
import { canPostNews } from '@/utils/roles';

/**
 * La pagina di una news: il titolo giallo sul blocco indaco, poi (se ci sono) quando e dove,
 * con i bottoni per l'edificio e la mappa, e il testo intero.
 */
export default function NewsItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const news = useAsync(() => fetchNewsItem(id), [id]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      {news.status === 'success' && news.data ? (
        <NewsDetail news={news.data} />
      ) : (
        <>
          <DetailHero overline="News" />
          <DetailSheet>
            <AsyncView
              {...news}
              isEmpty={(data) => data === null}
              emptyMessage="This news isn’t available any more.">
              {() => null}
            </AsyncView>
          </DetailSheet>
        </>
      )}
    </View>
  );
}

function NewsDetail({ news }: { news: CampusNews }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const { profile } = useProfile();
  const now = new Date();
  const posted = new Date(news.createdAt);
  const when = newsDateLong(news);
  const building = news.building;
  const dot = (dark ? building?.colorDark : building?.colorLight) ?? null;

  return (
    <>
      <DetailHero
        overline={
          <View style={[styles.chip, { backgroundColor: theme.heroButton }]}>
            <Newspaper size={14} color={theme.onEventHero} strokeWidth={2} />
            <Text numberOfLines={1} style={[styles.chipText, { color: theme.onEventHero }]}>
              {`News · posted ${timeAgo(posted, now)}`}
            </Text>
          </View>
        }>
        <View style={styles.title}>
          <DetailTitle>{news.title}</DetailTitle>
        </View>
      </DetailHero>

      <DetailSheet>
        <ScrollView
          contentContainerStyle={[detailStyles.content, { paddingBottom: insets.bottom + 24 }]}>
          {when || building ? (
            <InfoCard>
              {when ? (
                <InfoRow
                  divider={!!building}
                  icon={<CalendarDays size={20} color={theme.primary} strokeWidth={2} />}
                  label="When"
                  value={when}
                  note={newsDateNote(news, now)}
                />
              ) : null}
              {building ? (
                <>
                  <InfoRow
                    icon={<MapPin size={20} color={theme.primary} strokeWidth={2} />}
                    label="Where"
                    value={<PlaceValue name={building.name} dot={dot} />}
                    note={news.spot}
                  />
                  <PlaceButtons building={building} />
                </>
              ) : null}
            </InfoCard>
          ) : null}

          <TextCard title="Details" text={news.description} />

          <Text style={[detailStyles.footnote, { color: theme.textSecondary }]}>
            {`Posted by the campus moderators · ${shortDate(posted)}`}
          </Text>

          {canPostNews(profile?.role) ? (
            <DeleteButton kind="news" id={news.id} title={news.title} />
          ) : null}
        </ScrollView>
      </DetailSheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  chip: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  chipText: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  title: {
    paddingHorizontal: 20,
  },
});
