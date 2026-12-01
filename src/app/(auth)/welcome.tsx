import { router } from 'expo-router';
import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';

/** Scelta tra registrarsi e accedere. È la prima schermata dopo la presentazione e dopo un logout. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 px-6"
      style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }}>
      <View className="flex-1 items-center justify-center gap-5">
        <AppLogo size={112} />
        <View className="items-center gap-2">
          <Typography type="h1" align="center" accessibilityRole="header">
            MyCampus
          </Typography>
          <Typography type="lead" align="center" className="text-muted-foreground">
            Find your way around campus from day one.
          </Typography>
        </View>
      </View>

      <View className="gap-3">
        <Button size="lg" fullWidth onPress={() => router.push('/sign-up')}>
          Create an account
        </Button>
        <Button size="lg" variant="outline" fullWidth onPress={() => router.push('/sign-in')}>
          I already have an account
        </Button>
        <Typography type="small" align="center" className="pt-1 text-muted-foreground">
          You need an account to use MyCampus. It’s free and takes a minute.
        </Typography>
      </View>
    </View>
  );
}
