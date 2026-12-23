/**
 * Geometria della mappa del campus: come sta l'immagine dentro un riquadro e fin dove si può
 * spostare. Funzioni pure, usate anche durante i gesti sul thread UI (da qui i 'worklet').
 *
 * Convenzione: la mappa è disegnata centrata nel riquadro; `offset` è di quanto è spostata da lì
 * (in punti, positivo = verso destra / verso il basso).
 *
 * La mappa non si ingrandisce: è disegnata una volta sola a una misura fissa e si può solo
 * trascinare. Così i pin non vengono mai scalati e restano nitidi.
 */

export type Size = { width: number; height: number };
export type Offset = { x: number; y: number };

/** Il più piccolo e il più grande ingrandimento consentiti. */
export type ScaleLimits = { min: number; max: number };

/** Di quanto la mappa grande è più grande del riquadro (oltre a coprirlo): da trascinare. */
export const MAP_SCALE = 1.3;

/**
 * Gli ingrandimenti della mappa grande, rispetto alla sua misura fissa (`fixedMapSize`): al
 * minimo la mappa copre esattamente il riquadro (senza il 30% in più), al massimo è 3 volte.
 */
export const MAP_SCALE_LIMITS: ScaleLimits = { min: 1 / MAP_SCALE, max: 3 };

/** La dimensione della mappa che copre tutto il riquadro senza deformarsi (come `cover`). */
export function coverSize(box: Size, image: Size): Size {
  const scale = Math.max(box.width / image.width, box.height / image.height);
  return { width: image.width * scale, height: image.height * scale };
}

/** La misura fissa della mappa grande: copre il riquadro ed è `MAP_SCALE` volte più grande. */
export function fixedMapSize(box: Size, image: Size): Size {
  const cover = coverSize(box, image);
  return { width: cover.width * MAP_SCALE, height: cover.height * MAP_SCALE };
}

export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

/** Lo spostamento massimo (per lato) che non lascia mai vedere il bordo della mappa. */
/**export function maxOffset(canvas: Size, box: Size): Offset {
  'worklet';
  return {
    x: Math.max(0, (canvas.width - box.width) / 2),
    y: Math.max(0, (canvas.height - box.height) / 2),
  };
}*/

/**
 * Lo spostamento massimo (per lato) che non lascia mai vedere il bordo della mappa, a un dato
 * ingrandimento. Se la mappa ingrandita sta tutta nel riquadro non si sposta: resta al centro.
 */
export function maxOffset(canvas: Size, box: Size, scale = 1): Offset {
  'worklet';
  return {
    x: Math.max(0, (canvas.width * scale - box.width) / 2),
    y: Math.max(0, (canvas.height * scale - box.height) / 2),
  };
}

export function clampOffset(offset: Offset, canvas: Size, box: Size, scale = 1): Offset {
  'worklet';
  const max = maxOffset(canvas, box, scale);
  return { x: clamp(offset.x, -max.x, max.x), y: clamp(offset.y, -max.y, max.y) };
}

/**
 * Lo spostamento che porta un punto della mappa (`focus`, in frazioni 0–1 dell'immagine) il più
 * vicino possibile al centro del riquadro, senza scoprire i bordi.
 
export function offsetForFocus(focus: Offset, canvas: Size, box: Size): Offset {
  'worklet';
  return clampOffset(
    { x: (0.5 - focus.x) * canvas.width, y: (0.5 - focus.y) * canvas.height },
    canvas,
    box,
  );
}*/
export function offsetForFocus(focus: Offset, canvas: Size, box: Size, scale = 1): Offset {
  'worklet';
  return clampOffset(
    { x: (0.5 - focus.x) * canvas.width * scale, y: (0.5 - focus.y) * canvas.height * scale },
    canvas,
    box,
    scale,
  );
}

/**
 * Ingrandimento con due dita (o col doppio tocco): il punto sotto le dita (`focal`, coordinate nel
 * riquadro, dall'angolo in alto a sinistra) resta fermo. `factor` è di quanto si moltiplica
 * l'ingrandimento. Restituisce il nuovo ingrandimento (entro `limits`) e il nuovo spostamento
 * (senza bordi vuoti).
 */
export function zoomAround(
  current: { scale: number; offset: Offset },
  factor: number,
  focal: Offset,
  canvas: Size,
  box: Size,
  limits: ScaleLimits,
): { scale: number; offset: Offset } {
  'worklet';
  const scale = clamp(current.scale * factor, limits.min, limits.max);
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