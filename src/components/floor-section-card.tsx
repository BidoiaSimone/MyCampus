import { ArrowRight, MapPin } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { countPlaces } from '@/utils/building-services';
import type { FloorSection } from '@/utils/floor-levels';

type FloorSectionCardProps = {
  section: FloorSection;
  onPress: () => void;
};

/**
 * Un piano del livello scelto (es. 'BAS 0'): il nome grande come sui cartelli, la freccia e,
 * sotto, quanti luoghi ha.
 */
export function FloorSectionCard({ section, onPress }: FloorSectionCardProps) {
  const theme = useTheme();
  const places = section.placeCount === 0 ? 'No places yet' : countPlaces(section.placeCount);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${section.name}, ${places}`}
      pressScale={0.98}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.floorCard, shadowColor: theme.floorKeyShadow }]}>
      <View style={styles.top}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
          {section.name}
        </Text>
        <View style={[styles.arrow, { backgroundColor: theme.floorArrow }]}>
          <ArrowRight size={20} color={theme.onFloorArrow} strokeWidth={2} />
        </View>
      </View>
      <View style={styles.bottom}>
        <MapPin size={15} color={theme.textSecondary} strokeWidth={2} />
        <Text style={[styles.places, { color: theme.textSecondary }]}>
          {places}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 116,
    borderRadius: 24,
    padding: 18,
    justifyContent: 'space-between',
    gap: 12,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 22,
    letterSpacing: -0.2,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  places: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
});
