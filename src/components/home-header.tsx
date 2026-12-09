import { Skeleton } from 'panelui-native/components/skeleton';
import type { ReactNode } from 'react';
import { Typography } from 'panelui-native/components/typography';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { ProfileButton } from '@/components/profile-button';

type HomeHeaderProps = {
  /** Nome del campus scelto; `null` se non ce n'è uno, `undefined` mentre si carica. */
  campusName: string | null | undefined;
  displayName?: string | null;
  onProfilePress: () => void;
  /** Prima dell'avatar, es. lo scudo "To review" dei moderatori. */
  actions?: ReactNode;
};

/**
 * Intestazione della home: icona dell'app, il nome del campus scelto e l'avatar del profilo
 * (per i moderatori, prima dell'avatar, lo scudo "To review").
 * Il nome si legge soltanto: il campus si cambia dal profilo.
 */
export function HomeHeader({ campusName, displayName, onProfilePress, actions }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center justify-between gap-3 px-4 pb-3"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-1 flex-row items-center gap-3">
        <AppLogo size={40} />
        <View className="flex-1">
          {campusName === undefined ? (
            <Skeleton className="h-5 w-40 rounded-md" label="Loading your campus" />
          ) : (
            <Typography
              type="h5"
              accessibilityRole="header"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              className="tracking-tight">
              {campusName ?? 'No campus selected'}
            </Typography>
          )}
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        {actions}
        <ProfileButton name={displayName} onPress={onProfilePress} />
      </View>
    </View>
  );
}
