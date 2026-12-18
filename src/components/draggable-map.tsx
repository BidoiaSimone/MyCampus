import { useCallback, useMemo } from 'react';

import { DraggableSurface } from '@/components/draggable-surface';
import { MapCanvas } from '@/components/map-canvas';
import type { CampusMap, MapPin } from '@/data/types';
import { pinsCenter } from '@/utils/campus-map';
import { fixedMapSize, MAP_SCALE_LIMITS, type Size } from '@/utils/map-layout';

type DraggableMapProps = {
  map: CampusMap;
  /** L'edificio scelto dalla riga in basso: il suo pin è evidenziato. */
  selectedId: string | null;
  /** Cambia a ogni scelta (anche dello stesso edificio): la mappa ci torna sopra. */
  focusKey: number;
  onPinPress: (pin: MapPin) => void;
  /** Il tasto mirino: la mappa torna al centro e non resta nessun edificio scelto. */
  onRecenter: () => void;
};

/**
 * La mappa grande del campus, dentro la sua cornice: si trascina con un dito ma non si
 * ingrandisce. È disegnata una volta sola a misura fissa (copre la cornice + 30%), così i pin
 * non vengono mai scalati e restano nitidi. Il trascinamento è quello di `DraggableSurface`,
 * lo stesso della piantina di un piano.
 */
export function DraggableMap({ map, selectedId, focusKey, onPinPress, onRecenter }: DraggableMapProps) {
  const home = useMemo(() => pinsCenter(map.pins), [map.pins]);
  const sizeFor = useCallback((box: Size) => fixedMapSize(box, map.size), [map.size]);
  const focus = map.pins.find((p) => p.buildingId === selectedId) ?? null;

  return (
    <DraggableSurface
      sizeFor={sizeFor}
      limits={MAP_SCALE_LIMITS}
      home={home}
      focus={focus ? { x: focus.x, y: focus.y } : null}
      focusKey={focusKey}
      hint="Drag or pinch the map"
      recenterLabel="Back to the whole campus"
      onRecenter={onRecenter}>
      {(size) => (
        <MapCanvas map={map} size={size} selectedId={selectedId} onPinPress={onPinPress} />
      )}
    </DraggableSurface>
  );
}
