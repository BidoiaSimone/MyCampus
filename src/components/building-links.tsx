import { Layers, List, type LucideIcon } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type BuildingLinksProps = {
  /** `null`: l'edificio non ha ancora luoghi (o piani) e il tasto è spento. */
  onPlaces: (() => void) | null;
  onFloors: (() => void) | null;
};

/** I due tasti sotto la foto di un edificio: tutti i luoghi (indaco) e tutti i piani (giallo). */
export function BuildingLinks({ onPlaces, onFloors }: BuildingLinksProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <LinkButton
        label="See all places"
        icon={List}
        onPress={onPlaces}
        fill={theme.primary}
        ink={theme.onPrimary}
      />
      <LinkButton
        label="See all floors"
        icon={Layers}
        onPress={onFloors}
        fill={theme.accent}
        ink={theme.onAccent}
      />
    </View>
  );
}

type LinkButtonProps = {
  label: string;
  icon: LucideIcon;
  onPress: (() => void) | null;
  fill: string;
  ink: string;
};

function LinkButton({ label, icon: Icon, onPress, fill, ink }: LinkButtonProps) {
  const theme = useTheme();
  const disabled = onPress === null;
  const background = disabled ? theme.buttonDisabled : fill;
  const color = disabled ? theme.onButtonDisabled : ink;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      pressScale={0.97}
      onPress={onPress ?? undefined}
      style={[styles.button, { backgroundColor: background }]}>
      <Icon size={18} color={color} strokeWidth={2} />
      <Text numberOfLines={1} style={[styles.label, { color }]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 26,
  },
  label: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
});
