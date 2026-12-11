import { BadgeCheck, CircleAlert } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type VerifiedBadgeProps = {
  verified: boolean;
  /** `small` negli elenchi, `large` nella scheda del luogo. */
  size?: 'small' | 'large';
};

/**
 * Se un luogo è stato controllato di persona da un moderatore: verde "Verified" oppure giallo
 * tenue "Not verified yet". I luoghi non verificati si vedono lo stesso, ma vanno presi con
 * cautela (le informazioni potrebbero non essere giuste).
 */
export function VerifiedBadge({ verified, size = 'small' }: VerifiedBadgeProps) {
  const theme = useTheme();
  const large = size === 'large';
  const color = verified ? theme.onVerified : theme.onEventPending;
  const Icon = verified ? BadgeCheck : CircleAlert;

  return (
    <View
      style={[
        styles.badge,
        large ? styles.large : styles.small,
        { backgroundColor: verified ? theme.verified : theme.eventPending },
      ]}>
      <Icon size={large ? 16 : 13} color={color} strokeWidth={2.25} />
      <Text style={[large ? styles.largeText : styles.smallText, { color }]}>
        {verified ? 'Verified' : 'Not verified yet'}
      </Text>
    </View>
  );
}

/** Per i lettori di schermo, accanto al nome del luogo. */
export function verifiedLabel(verified: boolean): string {
  return verified ? 'verified' : 'not verified yet';
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  small: {
    gap: 4,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
  },
  large: {
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  smallText: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
  },
  largeText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
});
