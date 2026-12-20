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

/**
 * Very smooth vertical-flowing curve through the given points: every anchor gets a
 * vertical tangent (control points sit straight above/below it), so segments join
 * with C1 continuity and the result reads as a soft S-curve instead of a polyline.
 */
export function buildSmoothPath(points: RailPoint[]): string {
  if (points.length === 0) return '';
  const first = points[0];
  if (points.length === 1) return 'M ' + first.x.toFixed(1) + ' ' + first.y.toFixed(1);
  let d = 'M ' + first.x.toFixed(1) + ' ' + first.y.toFixed(1);
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dy = Math.max(1, (p2.y - p1.y) / 3);
    d +=
      ' C ' + p1.x.toFixed(1) + ' ' + (p1.y + dy).toFixed(1) +
      ' ' + p2.x.toFixed(1) + ' ' + (p2.y - dy).toFixed(1) +
      ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  }
  return d;
}
