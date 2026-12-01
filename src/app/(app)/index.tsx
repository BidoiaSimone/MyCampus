import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CampusMapPreview } from '@/components/campus-map-preview';
import { InlineError } from '@/components/inline-error';
import { NoCampus } from '@/components/no-campus';
import { ProfileButton } from '@/components/profile-button';
import { SearchLauncher } from '@/components/search-launcher';
import { ShortcutGrid } from '@/components/shortcut-grid';
import { fetchCategories } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { useHomeShortcuts } from '@/hooks/use-home-shortcuts';
import { useProfile } from '@/hooks/use-profile';
import { pickShortcutCategories } from '@/utils/shortcuts';

/**
 * Home: ricerca guidata, le scorciatoie scelte dal profilo, la mappa del campus (piccola: è un
 * pulsante che apre quella grande).
 * Senza un campus scelto mostra solo l'invito a sceglierlo.
 */
export default function HomeScreen() {
  const { status, profile, error, retry } = useProfile();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'MyCampus',
          headerRight: () => <ProfileButton onPress={() => router.push('/profile')} />,
        }}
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
    </>
  );
}

function CampusHome({ campusId }: { campusId: string }) {
  const insets = useSafeAreaInsets();
  const categories = useAsync(fetchCategories, []);
  const { ids } = useHomeShortcuts();

  const shortcuts = categories.data ? pickShortcutCategories(ids, categories.data) : undefined;

  return (
    <View className="flex-1 gap-5 px-4 pt-4" style={{ paddingBottom: insets.bottom + 16 }}>
      <SearchLauncher onPress={() => router.push('/search')} />

      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Typography type="h6">Quick access</Typography>
          <Button variant="ghost" size="xs" onPress={() => router.push('/profile')}>
            Edit
          </Button>
        </View>
        {categories.status === 'error' ? (
          <InlineError message="Couldn’t load your shortcuts." onRetry={categories.retry} />
        ) : (
          <ShortcutGrid
            categories={shortcuts}
            onPress={(category) =>
              router.push({ pathname: '/search/[category]', params: { category: category.id } })
            }
          />
        )}
      </View>

      <View className="flex-1 gap-2">
        <Typography type="h6">Campus map</Typography>
        <CampusMapPreview
          campusId={campusId}
          onOpen={() => router.push('/map')}
          className="flex-1 rounded-2xl border border-border"
        />
      </View>
    </View>
  );
}
