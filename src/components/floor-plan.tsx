import { Map as MapIcon, MapPin, Maximize2 } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { LoadingImage } from '@/components/loading-image';
import type { FloorPlan, PlanSpot } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { containSize } from '@/utils/floor-plan';

/** Il segno del luogo sulla piantina: un tondo giallo col bordo, centrato sul punto. */
const SPOT_SIZE = 30;

type FloorPlanImageProps = {
  plan: FloorPlan;
  /** Il nome del piano, per i lettori di schermo: 'Floor plan of BAS 2'. */
  floorName: string;
  /** Al massimo quanto è alta la piantina; in larghezza prende tutto lo spazio che ha. */
  maxHeight: number;
  /** Il luogo da segnare, con il suo nome; senza, solo la piantina. */
  spot?: PlanSpot | null;
  spotName?: string;
};

/**
 * La piantina di un piano (chiara o scura secondo il tema), la più grande che sta nello spazio
 * senza deformarsi, centrata. Qui non si ingrandisce: si apre a tutto schermo.
 */
export function FloorPlanImage({
  plan,
  floorName,
  maxHeight,
  spot,
  spotName,
}: FloorPlanImageProps) {
  const [width, setWidth] = useState(0);
  const size = containSize({ width, height: maxHeight }, plan.size);

  return (
    <View
      style={[styles.box, { height: size.height }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <FloorPlanCanvas
        plan={plan}
        size={size}
        floorName={floorName}
        spot={spot}
        spotName={spotName}
      />
    </View>
  );
}

type FloorPlanCanvasProps = {
  plan: FloorPlan;
  /** Quanto è grande la piantina sullo schermo, in punti (stesso rapporto dell'immagine). */
  size: { width: number; height: number };
  floorName: string;
  spot?: PlanSpot | null;
  spotName?: string;
  /** L'ingrandimento della piantina, se si può ingrandire: il segno resta della stessa misura. */
  scale?: SharedValue<number>;
};

/**
 * La piantina (chiara o scura secondo il tema) a una misura data, con il segno del luogo se
 * c'è. La usano la card e la piantina a tutto schermo, che si trascina e si ingrandisce.
 */
export function FloorPlanCanvas({
  plan,
  size,
  floorName,
  spot,
  spotName,
  scale,
}: FloorPlanCanvasProps) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const uri = dark && plan.darkUrl ? plan.darkUrl : plan.lightUrl;
  const label =
    spot && spotName
      ? `Floor plan of ${floorName}, ${spotName} is marked`
      : `Floor plan of ${floorName}`;
  const spotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale ? 1 / scale.value : 1 }],
  }));

  return (
    <View style={size} accessible accessibilityRole="image" accessibilityLabel={label}>
      <LoadingImage uri={uri} style={StyleSheet.absoluteFill} contentFit="fill" scale={scale} />
      {spot ? (
        <Animated.View
          testID="plan-spot"
          style={[
            styles.spot,
            {
              left: spot.x * size.width - SPOT_SIZE / 2,
              top: spot.y * size.height - SPOT_SIZE / 2,
              backgroundColor: theme.planSpot,
              borderColor: theme.planSpotBorder,
            },
            spotStyle,
          ]}>
          <MapPin size={14} color={theme.onPlanSpot} strokeWidth={2.5} />
        </Animated.View>
      ) : null}
    </View>
  );
}

type FloorPlanCardProps = FloorPlanImageProps & {
  /** La riga sotto la piantina, es. 'Tap the plan to see it full screen'. */
  caption: string;
  /** Apre la piantina a tutto schermo. */
  onPress: () => void;
};

/**
 * La card bianca con la piantina: il tasto per aprirla a tutto schermo in alto a destra e una
 * riga sotto. Se c'è un luogo segnato, la riga ha il quadratino giallo come legenda.
 */
export function FloorPlanCard({ caption, onPress, ...image }: FloorPlanCardProps) {
  const theme = useTheme();
  const marked = Boolean(image.spot);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Floor plan of ${image.floorName}`}
      accessibilityHint="Opens the floor plan full screen"
      pressScale={0.98}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.planCard, shadowColor: theme.planCardShadow }]}>
      <FloorPlanImage {...image} />
      <View style={[styles.expand, { backgroundColor: theme.planButton }]}>
        <Maximize2 size={15} color={theme.onPlanButton} strokeWidth={2} />
      </View>
      <View style={styles.caption}>
        {marked ? (
          <View
            style={[
              styles.swatch,
              { backgroundColor: theme.planSpot, borderColor: theme.planSpotBorder },
            ]}
          />
        ) : (
          <MapIcon size={13} color={theme.textSecondary} strokeWidth={2} />
        )}
        <Text numberOfLines={1} style={[styles.captionText, { color: theme.textSecondary }]}>
          {caption}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

type NoFloorPlanProps = {
  /** La riga sotto 'No floor plan yet'. */
  message: string;
};

/** Al posto della piantina, finché il piano non ne ha una: il riquadro tenue con l'icona. */
export function NoFloorPlan({ message }: NoFloorPlanProps) {
  const theme = useTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: theme.planCard, shadowColor: theme.planCardShadow }]}>
      <View style={[styles.empty, { backgroundColor: theme.planEmpty }]}>
        <View style={[styles.emptyBadge, { backgroundColor: theme.planEmptyBadge }]}>
          <MapIcon size={22} color={theme.onPlanEmpty} strokeWidth={2} />
        </View>
        <View style={styles.emptyTexts}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>No floor plan yet</Text>
          <Text style={[styles.emptyMessage, { color: theme.onPlanEmpty }]}>{message}</Text>
        </View>
      </View>
    </View>
  );
}

/** Quanto è alto `NoFloorPlan` (card e riquadro): la pagina del piano ci regola l'indaco. */
export const NO_FLOOR_PLAN_HEIGHT = 96;

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 10,
    gap: 8,
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  box: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spot: {
    position: 'absolute',
    width: SPOT_SIZE,
    height: SPOT_SIZE,
    borderRadius: SPOT_SIZE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expand: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    paddingBottom: 2,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  captionText: {
    flexShrink: 1,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  empty: {
    height: NO_FLOOR_PLAN_HEIGHT - 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  emptyBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTexts: {
    flex: 1,
    gap: 3,
  },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  emptyMessage: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
