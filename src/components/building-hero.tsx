import { ChevronLeft, Layers, MapPin } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Di quanto il fondo grigio sale sopra il blocco indaco. */
export const BUILDING_SHEET_OVERLAP = 28;
/** Di quanto la foto entra nel blocco indaco (fondo grigio compreso). */
export const BUILDING_PHOTO_RISE = 110;

/** Quello che serve al blocco indaco: `BuildingWithPlaces` va bene così com'è. */
export type BuildingHeroData = {
  name: string;
  /** Il testo corto del pin, es. 'ALFA'; `null`: niente etichetta. */
  label: string | null;
  colorLight: string | null;
  address?: string | null;
  campusAddress?: string | null;
  campusName?: string;
};

type BuildingHeroProps = {
  /** `undefined` mentre l'edificio si carica. */
  building: BuildingHeroData | undefined;
  onBack: () => void;
  /** Il titolo giallo al posto del nome dell'edificio (la pagina di un piano: 'BAS 2'). */
  title?: string;
  /**
   * Una riga al posto dell'indirizzo, con l'icona dei piani (es. '11 levels · 15 floors').
   * Senza: l'indirizzo con il campus.
   */
  detail?: string;
  /** `false`: niente spazio sotto per la foto (la schermata dei piani). Di base `true`. */
  withPhoto?: boolean;
  /**
   * Di quanto la card sotto (foto o piantina) entra nel blocco indaco. Se c'è vale più di
   * `withPhoto`: la pagina di un piano lo cambia se c'è la piantina o solo il riquadro vuoto.
   */
  rise?: number;
};

/**
 * Il blocco indaco in cima alla schermata di un edificio: indietro, il nome in giallo con il
 * testo del suo pin (nello stesso colore della mappa) e l'indirizzo con il campus.
 * Sotto lascia spazio alla foto, che sta a cavallo tra l'indaco e il fondo grigio.
 * Sostituisce la barra della Stack (la schermata ha `headerShown: false`), come nel profilo.
 * La usano anche i piani dell'edificio: con `detail` al posto dell'indirizzo e senza la foto.
 */
export function BuildingHero({
  building,
  onBack,
  title,
  detail,
  withPhoto = true,
  rise,
}: BuildingHeroProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const address = building?.address ?? building?.campusAddress;
  const where = detail ?? [address, building?.campusName].filter(Boolean).join(' · ');
  const WhereIcon = detail ? Layers : MapPin;

  return (
    <View
      style={[
        styles.hero,
        {
          backgroundColor: theme.buildingHero,
          paddingTop: insets.top + 4,
          paddingBottom:
            rise !== undefined
              ? rise + 16
              : withPhoto
                ? BUILDING_PHOTO_RISE + 16
                : BUILDING_SHEET_OVERLAP + 22,
        },
      ]}>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={6}
        pressScale={0.9}
        onPress={onBack}
        style={[styles.round, { backgroundColor: theme.heroButton }]}>
        <ChevronLeft size={22} color={theme.onBuildingHero} strokeWidth={2} />
      </AnimatedPressable>

      {building ? (
        <View style={styles.texts}>
          <View style={styles.nameRow}>
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              style={[styles.name, { color: theme.buildingHeroTitle }]}>
              {title ?? building.name}
            </Text>
            {building.label ? (
              <Text
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={[
                  styles.tag,
                  {
                    backgroundColor: theme.buildingTag,
                    color: building.colorLight ?? theme.text,
                  },
                ]}>
                {building.label}
              </Text>
            ) : null}
          </View>
          {where ? (
            <View style={styles.whereRow}>
              <WhereIcon size={14} color={theme.buildingHeroMuted} strokeWidth={2} />
              <Text numberOfLines={2} style={[styles.where, { color: theme.buildingHeroMuted }]}>
                {where}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 14,
    paddingHorizontal: 20,
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  name: {
    flexShrink: 1,
    fontFamily: Fonts.bold,
    fontSize: 28,
    letterSpacing: -0.3,
  },
  tag: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  whereRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  where: {
    flexShrink: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
});
