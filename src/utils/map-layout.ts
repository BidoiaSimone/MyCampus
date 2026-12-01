/**
 * Geometria della mappa del campus: come sta l'immagine dentro un riquadro e fin dove si può
 * spostare. Funzioni pure, usate anche durante i gesti sul thread UI (da qui i 'worklet').
 *
 * Convenzione: la mappa è disegnata centrata nel riquadro; `offset` è di quanto è spostata da lì
 * (in punti, positivo = verso destra / verso il basso) e `scale` di quanto è ingrandita.
 */

export type Size = { width: number; height: number };
export type Offset = { x: number; y: number };

export const MIN_SCALE = 1;
export const MAX_SCALE = 4;

/** La dimensione della mappa che copre tutto il riquadro senza deformarsi (come `cover`). */
export function coverSize(box: Size, image: Size): Size {
  const scale = Math.max(box.width / image.width, box.height / image.height);
  return { width: image.width * scale, height: image.height * scale };
}

export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

/** Lo spostamento massimo (per lato) che non lascia mai vedere il bordo della mappa. */
export function maxOffset(canvas: Size, box: Size, scale: number): Offset {
  'worklet';
  return {
    x: Math.max(0, (canvas.width * scale - box.width) / 2),
    y: Math.max(0, (canvas.height * scale - box.height) / 2),
  };
}

export function clampOffset(offset: Offset, canvas: Size, box: Size, scale: number): Offset {
  'worklet';
  const max = maxOffset(canvas, box, scale);
  return { x: clamp(offset.x, -max.x, max.x), y: clamp(offset.y, -max.y, max.y) };
}

/**
 * Lo spostamento che porta un punto della mappa (`focus`, in frazioni 0–1 dell'immagine) il più
 * vicino possibile al centro del riquadro, senza scoprire i bordi.
 */
export function offsetForFocus(focus: Offset, canvas: Size, box: Size, scale = 1): Offset {
  return clampOffset(
    { x: (0.5 - focus.x) * canvas.width * scale, y: (0.5 - focus.y) * canvas.height * scale },
    canvas,
    box,
    scale,
  );
}

/**
 * Ingrandimento con due dita: il punto sotto le dita (`focal`, coordinate nel riquadro) resta fermo.
 * Restituisce il nuovo ingrandimento (entro i limiti) e il nuovo spostamento.
 */
export function zoomAround(
  current: { scale: number; offset: Offset },
  factor: number,
  focal: Offset,
  canvas: Size,
  box: Size,
): { scale: number; offset: Offset } {
  'worklet';
  const scale = clamp(current.scale * factor, MIN_SCALE, MAX_SCALE);
  const applied = scale / current.scale;
  // Il punto sotto le dita, misurato dal centro del riquadro.
  const px = focal.x - box.width / 2;
  const py = focal.y - box.height / 2;
  const offset = clampOffset(
    { x: px - (px - current.offset.x) * applied, y: py - (py - current.offset.y) * applied },
    canvas,
    box,
    scale,
  );
  return { scale, offset };
}
