import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { type ComponentRef, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import type { FloorLevel } from '@/utils/floor-levels';

const KEY_SIZE = 52;
const KEY_GAP = 8;
const SIDE = 20;
/** Oltre questi tasti la fila non sta tutta sullo schermo: compare "Swipe for more". */
const KEYS_IN_VIEW = 5;

type LevelStripProps = {
  levels: readonly FloorLevel[];
  selected: number;
  onSelect: (index: number) => void;
};

/**
 * La pulsantiera dei piani: un tasto tondo per livello, dal più basso, in una fila che scorre di
 * lato. Il livello scelto è giallo; sotto il numero un puntino per ogni piano del livello.
 * Quando si cambia livello la fila scorre per tenerlo in vista.
 */
export function LevelStrip({ levels, selected, onSelect }: LevelStripProps) {
  const theme = useTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const x = selected * (KEY_SIZE + KEY_GAP) - 2 * (KEY_SIZE + KEY_GAP);
    scroll.current?.scrollTo({ x: Math.max(0, x), animated: true });
  }, [selected]);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.caption, { color: theme.textSecondary }]}>Choose a level</Text>
        {levels.length > KEYS_IN_VIEW ? (
          <Text style={[styles.hint, { color: theme.textSecondary }]}>Swipe for more →</Text>
        ) : null}
      </View>
      <ScrollView
        ref={scroll}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}>
        {levels.map((item, index) => {
          const active = index === selected;
          const sections = item.sections.length;
          return (
            <AnimatedPressable
              key={item.level}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${sections} ${sections === 1 ? 'floor' : 'floors'}`}
              accessibilityState={{ selected: active }}
              pressScale={0.92}
              onPress={() => onSelect(index)}
              style={[
                styles.key,
                {
                  backgroundColor: active ? theme.floorKeyActive : theme.floorKey,
                  shadowColor: theme.floorKeyShadow,
                  shadowOpacity: active ? 0.18 : 0.08,
                  shadowRadius: active ? 6 : 2,
                  shadowOffset: { width: 0, height: active ? 4 : 1 },
                  elevation: active ? 4 : 1,
                },
              ]}>
              <Text
                style={[styles.number, { color: active ? theme.onFloorKeyActive : theme.onFloorKey }]}>
                {item.short}
              </Text>
              <View style={styles.dots}>
                {item.sections.map((section) => (
                  <View
                    key={section.floor.id}
                    style={[
                      styles.dot,
                      { backgroundColor: active ? theme.floorDotActive : theme.floorDot },
                    ]}
                  />
                ))}
              </View>
            </AnimatedPressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: SIDE,
  },
  caption: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  hint: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  row: {
    gap: KEY_GAP,
    paddingHorizontal: SIDE,
    paddingTop: 2,
    paddingBottom: 10,
  },
  key: {
    width: KEY_SIZE,
    height: KEY_SIZE,
    borderRadius: KEY_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  number: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
  dots: {
    flexDirection: 'row',
    gap: 3,
    height: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
});
