import { UserRound } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { initials } from '@/utils/initials';

/** L'avatar nell'intestazione della home: le iniziali del nome (o un'icona) e apre il profilo. */
export function ProfileButton({ name, onPress }: { name?: string | null; onPress: () => void }) {
  const theme = useTheme();
  const letters = initials(name);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="Profile"
      hitSlop={6}
      pressScale={0.9}
      onPress={onPress}
      style={[styles.avatar, { backgroundColor: theme.avatar }]}>
      {letters ? (
        <Text style={[styles.letters, { color: theme.onAvatar }]}>{letters}</Text>
      ) : (
        <UserRound size={20} color={theme.onAvatar} strokeWidth={2} />
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letters: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    includeFontPadding: false,
  },
});
