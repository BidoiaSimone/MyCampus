import Maximize01Icon from '@hugeicons/core-free-icons/Maximize01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GlassSurface } from '@/components/glass-surface';
import { InlineError } from '@/components/inline-error';
import { MapCanvas } from '@/components/map-canvas';
import { fetchCampusMap } from '@/data/campus-map';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { pinsCenter } from '@/utils/campus-map';
import { coverSize, offsetForFocus, type Size } from '@/utils/map-layout';

type CampusMapPreviewProps = {
  campusId: string;
  onOpen: () => void;
  className?: string;
};

/**
 * La mappa piccola della home: tutta un unico pulsante che apre la mappa grande.
 * Riempie il suo riquadro (come `cover`) partendo dalla zona con gli edifici.
 */
export function CampusMapPreview({ campusId, onOpen, className }: CampusMapPreviewProps) {
  const map = useAsync(() => fetchCampusMap(campusId), [campusId]);
  const [box, setBox] = useState<Size>();
  const theme = useTheme();

  if (map.status === 'loading') {
    return <Skeleton className={className} label="Loading the campus map" />;
  }
  if (map.status === 'error') {
    return <InlineError message="Couldn’t load the campus map." onRetry={map.retry} />;
  }
  if (!map.data) {
    return (
      <View className={`items-center justify-center bg-muted p-4 ${className ?? ''}`}>
        <Typography type="body-sm" className="text-center text-muted-foreground">
          There’s no map for this campus yet.
        </Typography>
      </View>
    );
  }

  const campusMap = map.data;
  const canvas = box ? coverSize(box, campusMap.size) : undefined;
  const offset =
    box && canvas ? offsetForFocus(pinsCenter(campusMap.pins), canvas, box) : { x: 0, y: 0 };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`Map of ${campusMap.name}`}
      accessibilityHint="Opens the full map"
      pressScale={0.98}
      onPress={onOpen}
      className={`overflow-hidden ${className ?? ''}`}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
      }}>
      {box && canvas ? (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            position: 'absolute',
            left: (box.width - canvas.width) / 2 + offset.x,
            top: (box.height - canvas.height) / 2 + offset.y,
          }}>
          <MapCanvas map={campusMap} size={canvas} pinSize="sm" />
        </View>
      ) : null}

      <GlassSurface style={styles.chip}>
        <HugeiconsIcon icon={Maximize01Icon} size={14} color={theme.text} strokeWidth={2} />
        <Text style={[styles.chipText, { color: theme.text }]}>Open map</Text>
      </GlassSurface>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
