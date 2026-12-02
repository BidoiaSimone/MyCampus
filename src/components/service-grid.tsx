import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { type BuildingService, countPlaces } from '@/utils/building-services';
import { rowsOf } from '@/utils/rows-of';

type ServiceGridProps = {
  services: BuildingService[];
  onPress: (service: BuildingService) => void;
};

const COLUMNS = 2;

/**
 * I servizi di un edificio: card bianche grandi, due per riga, con l'icona, il nome e quanti
 * luoghi ci sono. Toccandone una si vedono quei luoghi dentro l'edificio.
 */
export function ServiceGrid({ services, onPress }: ServiceGridProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {rowsOf(services, COLUMNS).map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((service) => {
            const count = countPlaces(service.count);
            return (
              <AnimatedPressable
                key={service.category.id}
                accessibilityRole="button"
                accessibilityLabel={`${service.category.label_en}, ${count}`}
                accessibilityHint="Shows these places in this building"
                pressScale={0.97}
                onPress={() => onPress(service)}
                style={[styles.tile, { backgroundColor: theme.buildingCard, shadowColor: theme.text }]}>
                <View style={[styles.iconTile, { backgroundColor: theme.tonal }]}>
                  <CategoryIcon name={service.category.icon} color={theme.primary} size={24} />
                </View>
                <View style={styles.texts}>
                  <Text numberOfLines={1} style={[styles.label, { color: theme.text }]}>
                    {service.category.label_en}
                  </Text>
                  <Text style={[styles.count, { color: theme.textSecondary }]}>{count}</Text>
                </View>
              </AnimatedPressable>
            );
          })}
          {/* Riga incompleta: uno spazio vuoto tiene la card larga metà, come le altre. */}
          {row.length < COLUMNS ? <View style={styles.spacer} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tile: {
    flex: 1,
    height: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: 20,
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  iconTile: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 15,
  },
  count: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  spacer: {
    flex: 1,
  },
});
