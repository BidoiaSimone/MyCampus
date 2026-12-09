import { ShieldCheck } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { fetchReviewCount } from '@/data/review';
import { useAsync } from '@/hooks/use-async';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type ReviewButtonProps = {
  campusId: string;
  onPress: () => void;
};

/**
 * Lo scudo accanto all'avatar, solo per moderatori e admin: apre "To review". Il numero giallo
 * conta gli eventi proposti e i luoghi da controllare; si aggiorna ogni volta che si torna alla
 * home. Se il conteggio non si carica lo scudo resta, senza numero.
 */
export function ReviewButton({ campusId, onPress }: ReviewButtonProps) {
  const theme = useTheme();
  const count = useAsync(() => fetchReviewCount(campusId), [campusId]);
  useRefreshOnFocus(count.retry);

  const waiting = count.data ?? 0;
  const label = waiting === 0 ? 'To review' : `To review, ${waiting} waiting`;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      pressScale={0.9}
      onPress={onPress}
      style={[styles.button, { backgroundColor: theme.tonal }]}>
      <ShieldCheck size={20} color={theme.primary} strokeWidth={2} />
      {waiting > 0 ? (
        <View
          style={[styles.badge, { backgroundColor: theme.accent, borderColor: theme.background }]}>
          <Text style={[styles.badgeText, { color: theme.onAccent }]}>
            {waiting > 99 ? '99+' : waiting}
          </Text>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    includeFontPadding: false,
  },
});
