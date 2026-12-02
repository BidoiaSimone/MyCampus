import { ChevronDown } from 'lucide-react-native';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { ProfileButton } from '@/components/profile-button';
import { useTheme } from '@/hooks/use-theme';

type HomeHeaderProps = {
  /** Nome del campus scelto; `null` se non ce n'è uno, `undefined` mentre si carica. */
  campusName: string | null | undefined;
  displayName?: string | null;
  /** Il campus si cambia dal profilo: toccare il nome porta lì. */
  onCampusPress: () => void;
  onProfilePress: () => void;
};

/** Intestazione della home: icona dell'app, campus scelto e avatar del profilo. */
export function HomeHeader({ campusName, displayName, onCampusPress, onProfilePress }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const title = campusName ?? 'Choose your campus';

  return (
    <View
      className="flex-row items-center justify-between gap-3 px-4 pb-3"
      style={{ paddingTop: insets.top + 8 }}>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel={campusName ? `Your campus: ${campusName}` : title}
        accessibilityHint="Opens your profile, where you can change campus"
        pressScale={0.98}
        disabled={campusName === undefined}
        onPress={onCampusPress}
        className="flex-1 flex-row items-center gap-3">
        <AppLogo size={40} />
        <View className="flex-1 gap-0.5">
          <Typography type="body-xs" className="text-muted-foreground">
            Your campus
          </Typography>
          {campusName === undefined ? (
            <Skeleton className="h-5 w-40 rounded-md" label="Loading your campus" />
          ) : (
            <View className="flex-row items-center gap-1">
              <Typography
                type="h5"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                className="shrink tracking-tight">
                {title}
              </Typography>
              <ChevronDown size={16} color={theme.textSecondary} strokeWidth={2.25} />
            </View>
          )}
        </View>
      </AnimatedPressable>
      <ProfileButton name={displayName} onPress={onProfilePress} />
    </View>
  );
}
