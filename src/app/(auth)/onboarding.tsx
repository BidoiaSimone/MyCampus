import CheckmarkBadge01Icon from '@hugeicons/core-free-icons/CheckmarkBadge01Icon';
import MapsLocation01Icon from '@hugeicons/core-free-icons/MapsLocation01Icon';
import Search01Icon from '@hugeicons/core-free-icons/Search01Icon';
import Coffee02Icon from '@hugeicons/core-free-icons/Coffee02Icon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/app-logo';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { Spacing } from '@/theme';

const FEATURES: { icon: IconSvgElement; title: string; text: string }[] = [
  {
    icon: Search01Icon,
    title: 'Find any room, step by step',
    text: 'Pick what you need, then the building, then the room. No room codes to know in advance.',
  },
  {
    icon: Coffee02Icon,
    title: 'The everyday stuff',
    text: 'Where to heat your lunch, the bar, vending machines, study rooms and smoking areas.',
  },
  {
    icon: MapsLocation01Icon,
    title: 'Campus at a glance',
    text: 'Every building on one map, so you know where you are and where to go next.',
  },
  {
    icon: CheckmarkBadge01Icon,
    title: 'Checked on site',
    text: 'Places are added by the MyCampus team and checked in person by moderators on campus.',
  },
];

/** Presentazione dell'app: compare solo la prima volta che la si apre su questo telefono. */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { markSeen } = useOnboarding();

  return (
    <View className="flex-1" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <ScrollView contentContainerStyle={styles.content}>
        <View className="items-center gap-4">
          <AppLogo size={96} />
          <View className="items-center gap-2">
            <Typography type="h1" align="center" accessibilityRole="header">
              Welcome to MyCampus
            </Typography>
            <Typography type="lead" align="center" className="text-muted-foreground">
              Your guide to campus, made for students who are here for the first time.
            </Typography>
          </View>
        </View>

        <View className="gap-5">
          {FEATURES.map((feature) => (
            <Feature key={feature.title} {...feature} />
          ))}
        </View>
      </ScrollView>

      <View className="px-6 pb-4 pt-2">
        <Button size="lg" fullWidth onPress={markSeen}>
          Get started
        </Button>
      </View>
    </View>
  );
}

function Feature({ icon, title, text }: { icon: IconSvgElement; title: string; text: string }) {
  const theme = useTheme();

  return (
    <View
      className="flex-row items-start gap-4"
      accessible
      accessibilityLabel={`${title}. ${text}`}>
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-sunflower">
        <HugeiconsIcon icon={icon} size={22} color={theme.onAccent} strokeWidth={1.75} />
      </View>
      <View className="flex-1 gap-0.5">
        <Typography type="large" weight="semibold">
          {title}
        </Typography>
        <Typography type="body-sm" className="text-muted-foreground">
          {text}
        </Typography>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    gap: Spacing.xl + Spacing.sm,
  },
});
