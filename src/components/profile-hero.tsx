import { ChevronLeft, UserRound } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { initials } from '@/utils/initials';

/** Di quanto la card dei dati sale sopra il blocco indaco. */
export const HERO_CARD_OVERLAP = 56;

type ProfileHeroProps = {
  /** `undefined` mentre il profilo si carica. */
  name: string | null | undefined;
  email: string | undefined;
  onBack: () => void;
};

/**
 * Il blocco indaco in cima al profilo: indietro, avatar con le iniziali, nome ed email.
 * Sostituisce la barra della Stack (la schermata ha `headerShown: false`).
 */
export function ProfileHero({ name, email, onBack }: ProfileHeroProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const letters = initials(name);

  return (
    <View
      style={[
        styles.hero,
        {
          backgroundColor: theme.profileHero,
          paddingTop: insets.top + 4,
          paddingBottom: HERO_CARD_OVERLAP + 20,
        },
      ]}>
      <View style={styles.bar}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={6}
          pressScale={0.9}
          onPress={onBack}
          style={[styles.round, { backgroundColor: theme.heroButton }]}>
          <ChevronLeft size={22} color={theme.onProfileHero} strokeWidth={2} />
        </AnimatedPressable>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.onProfileHero }]}>
          Profile
        </Text>
        <View style={styles.round} />
      </View>

      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.avatar, { backgroundColor: theme.accent }]}>
        {letters ? (
          <Text style={[styles.letters, { color: theme.onAccent }]}>{letters}</Text>
        ) : (
          <UserRound size={32} color={theme.onAccent} strokeWidth={2} />
        )}
      </View>

      <View style={styles.identity}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.onProfileHero }]}>
          {name || 'Your profile'}
        </Text>
        {email ? (
          <Text numberOfLines={1} style={[styles.email, { color: theme.profileHeroMuted }]}>
            {email}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  bar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: Fonts.semibold,
    fontSize: 17,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letters: {
    fontFamily: Fonts.semibold,
    fontSize: 26,
    includeFontPadding: false,
  },
  identity: {
    alignItems: 'center',
    gap: 4,
    maxWidth: '100%',
  },
  name: {
    fontFamily: Fonts.semibold,
    fontSize: 22,
    letterSpacing: -0.3,
  },
  email: {
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
});
