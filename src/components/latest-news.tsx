import { Newspaper } from 'lucide-react-native';
import { Skeleton } from 'panelui-native/components/skeleton';
import { useColorScheme } from 'react-native';

import { HOME_CARD_HEIGHT, HomeCard, HomeEmpty, HomeSection } from '@/components/home-card';
import { InlineError } from '@/components/inline-error';
import { fetchLatestNews } from '@/data/news';
import { useAsync } from '@/hooks/use-async';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo } from '@/utils/event-time';
import { newsDateLabel, newsPlace } from '@/utils/news-date';

type LatestNewsProps = {
  campusId: string;
  /** Apre la pagina News ("All news", o la riga vuota). */
  onOpenNews: () => void;
  /** Apre la pagina della news della scheda. */
  onOpenItem: (newsId: string) => void;
};

/**
 * Nella home, sotto il prossimo evento: l'ultima news del campus nella scheda gialla, con lo
 * stesso disegno di quella degli eventi. L'etichetta è la data della news o, se non ne ha,
 * quando è stata pubblicata.
 */
export function LatestNews({ campusId, onOpenNews, onOpenItem }: LatestNewsProps) {
  const latest = useAsync(() => fetchLatestNews(campusId), [campusId]);
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  useRefreshOnFocus(latest.retry);

  let content;
  if (latest.status === 'loading') {
    content = (
      <Skeleton
        className="rounded-2xl"
        style={{ height: HOME_CARD_HEIGHT }}
        label="Loading the latest news"
      />
    );
  } else if (latest.status === 'error') {
    content = <InlineError message="Couldn’t load the news." onRetry={latest.retry} />;
  } else if (latest.data) {
    const news = latest.data;
    const now = new Date();
    const posted = `Posted ${timeAgo(new Date(news.createdAt), now)}`;
    const label = newsDateLabel(news, now) ?? posted;
    const place = newsPlace(news);
    content = (
      <HomeCard
        tone="news"
        label={label}
        title={news.title}
        place={place}
        dot={(dark ? news.building?.colorDark : news.building?.colorLight) ?? null}
        accessibilityLabel={[news.title, label, place].filter(Boolean).join(', ')}
        accessibilityHint="Opens the news"
        onPress={() => onOpenItem(news.id)}
      />
    );
  } else {
    content = (
      <HomeEmpty
        icon={<Newspaper size={20} color={theme.onNewsEmpty} strokeWidth={2} />}
        text="No news yet"
        background={theme.newsEmpty}
        color={theme.onNewsEmpty}
        accessibilityLabel="No news yet. See the news page"
        onPress={onOpenNews}
      />
    );
  }

  return (
    <HomeSection title="Latest news" linkLabel="All news" onLink={onOpenNews}>
      {content}
    </HomeSection>
  );
}
