export const RAIL_CURVE_MAX_SHIFT = 40;

export interface RailPoint {
  x: number;
  y: number;
}

/**
 * Horizontal offset (px) for a rail node: bigger diaries push the node further
 * away from the centre line. Direction follows the card side.
 */
export function railNodeShift(wordCount: number, maxWords: number, side: 'is-left' | 'is-right'): number {
  const ratio = maxWords > 0 ? Math.min(1, Math.max(0, wordCount / maxWords)) : 0;
  const amplitude = RAIL_CURVE_MAX_SHIFT * (0.2 + 0.8 * Math.sqrt(ratio));
  const shift = Math.round(amplitude);
  return side === 'is-right' ? shift : -shift;
}

/** Smooth cubic-bezier path (Catmull-Rom) through the given points. */
export function buildSmoothPath(points: RailPoint[]): string {
  if (points.length === 0) return '';
  const first = points[0];
  if (points.length === 1) return 'M ' + first.x.toFixed(1) + ' ' + first.y.toFixed(1);
  let d = 'M ' + first.x.toFixed(1) + ' ' + first.y.toFixed(1);
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d +=
      ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) +
      ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) +
      ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  }
  return d;
}
