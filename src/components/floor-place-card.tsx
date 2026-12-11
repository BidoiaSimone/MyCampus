import { BadgeCheck, ChevronRight, CircleAlert } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { verifiedLabel } from '@/components/verified-badge';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type FloorPlaceCardProps = {
  name: string;
  /** Il nome della categoria, sotto il nome. */
  category: string;
  icon: string | null;
  verified: boolean;
  onPress: () => void;
};

/**
 * Un luogo nella pagina del piano: l'icona della categoria, il nome con accanto il segno della
 * verifica (verde se un moderatore l'ha controllato di persona, giallo se no) e la freccia.
 */
export function FloorPlaceCard({ name, category, icon, verified, onPress }: FloorPlaceCardProps) {
  const theme = useTheme();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${category}, ${verifiedLabel(verified)}`}
      pressScale={0.98}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: theme.placeCard, shadowColor: theme.placeCardShadow },
      ]}>
      <View style={[styles.tile, { backgroundColor: theme.tonal }]}>
        <CategoryIcon name={icon} color={theme.primary} size={19} />
      </View>
      <View style={styles.texts}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
            {name}
          </Text>
          <VerifiedMark verified={verified} />
        </View>
        <Text numberOfLines={1} style={[styles.category, { color: theme.textSecondary }]}>
          {category}
        </Text>
      </View>
      <ChevronRight size={18} color={theme.primary} strokeWidth={2} />
    </AnimatedPressable>
  );
}

/** Solo il segno della verifica, senza testo (il testo è nella legenda sopra la lista). */
export function VerifiedMark({ verified, size = 14 }: { verified: boolean; size?: number }) {
  const theme = useTheme();
  return verified ? (
    <BadgeCheck size={size} color={theme.onVerified} strokeWidth={2.25} />
  ) : (
    <CircleAlert size={size} color={theme.notVerifiedIcon} strokeWidth={2.25} />
  );
}

/** La legenda dei due segni, sopra la lista dei luoghi. */
export function VerifiedLegend() {
  const theme = useTheme();
  return (
    <View
      style={styles.legend}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <View style={styles.legendItem}>
        <VerifiedMark verified size={13} />
        <Text style={[styles.legendText, { color: theme.textSecondary }]}>verified</Text>
      </View>
      <View style={styles.legendItem}>
        <VerifiedMark verified={false} size={13} />
        <Text style={[styles.legendText, { color: theme.textSecondary }]}>not yet</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  category: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendText: {
    fontFamily: Fonts.regular,
    fontSize: 11,
  },
});
