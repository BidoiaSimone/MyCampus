import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';
import { useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CampusMapPreview } from '@/components/campus-map-preview';
import { HomeHeader } from '@/components/home-header';
import { InlineError } from '@/components/inline-error';
import { NextEvent } from '@/components/next-event';
import { NoCampus } from '@/components/no-campus';
import { ReviewButton } from '@/components/review-button';
import { SearchLauncher } from '@/components/search-launcher';
import { ShortcutGrid } from '@/components/shortcut-grid';
import { fetchCampuses } from '@/data/campuses';
import { fetchCategories } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { canReview } from '@/utils/roles';
import { HOME_SHORTCUTS, pickShortcutCategories } from '@/utils/shortcuts';

/**
 * Home, tutta in una schermata senza scorrere: in alto icona dell'app, campus e profilo (e per
 * moderatori e admin lo scudo "To review"); al
 * centro la mappa (è un pulsante che apre quella grande) e sotto il prossimo evento del campus;
 * in basso, dove arriva il pollice, le quattro scorciatoie e la ricerca guidata.
 * Senza un campus scelto mostra solo l'invito a sceglierlo.
 */
export default function HomeScreen() {
  const { status, profile, error, retry } = useProfile();
  const campuses = useAsync(fetchCampuses, []);
  useHomeStatusBar();

  // undefined = ancora in caricamento (l'intestazione mostra un segnaposto).
  let campusName: string | null | undefined;
  if (status === 'error') campusName = 'MyCampus';
  else if (profile && !profile.campus_id) campusName = null;
  else if (profile && campuses.status !== 'loading') {
    campusName = campuses.data?.find((campus) => campus.id === profile.campus_id)?.name ?? 'MyCampus';
  }

  return (
    <View className="flex-1 bg-background">
      <HomeHeader
        campusName={campusName}
        displayName={profile?.display_name}
        onProfilePress={() => router.push('/profile')}
        actions={
          profile?.campus_id && canReview(profile.role) ? (
            <ReviewButton campusId={profile.campus_id} onPress={() => router.push('/review')} />
          ) : null
        }
      />
      <AsyncView status={status} data={profile} error={error} retry={retry}>
        {(data) =>
          data.campus_id ? (
            <CampusHome campusId={data.campus_id} />
          ) : (
            <NoCampus onChoose={() => router.push('/profile')} />
          )
        }
      </AsyncView>
    </View>
  );
}

/**
 * La home non ha la barra indaco delle altre schermate: lo sfondo è chiaro, quindi nel tema
 * chiaro l'ora e la batteria devono essere scure. Uscendo si torna al bianco delle altre.
 */
function useHomeStatusBar() {
  const scheme = useColorScheme();
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(scheme === 'dark' ? 'light' : 'dark');
      return () => setStatusBarStyle('light');
    }, [scheme]),
  );
}

function CampusHome({ campusId }: { campusId: string }) {
  const insets = useSafeAreaInsets();
  const categories = useAsync(fetchCategories, []);

  const shortcuts = categories.data
    ? pickShortcutCategories(HOME_SHORTCUTS, categories.data)
    : undefined;

  return (
    <View className="flex-1 gap-3 px-3" style={{ paddingBottom: insets.bottom + 12 }}>
      <CampusMapPreview
        campusId={campusId}
        onOpen={() => router.push('/map')}
        className="flex-1 rounded-3xl"
      />

      <NextEvent campusId={campusId} onOpenEvents={() => router.push('/events')} />

      {categories.status === 'error' ? (
        <InlineError message="Couldn’t load the shortcuts." onRetry={categories.retry} />
      ) : (
        <ShortcutGrid
          categories={shortcuts}
          onPress={(category) =>
            router.push({ pathname: '/search/[category]', params: { category: category.id } })
          }
        />
      )}

      <SearchLauncher onPress={() => router.push('/search')} />
    </View>
  );
}
