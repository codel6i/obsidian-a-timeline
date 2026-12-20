import { describe, expect, it } from 'vitest';
import { buildSmoothPath, curvePointAt, railNodeShift, RAIL_CURVE_MAX_SHIFT } from '../src/rail-curve';

describe('rail-curve helpers', () => {
  it('scales the horizontal shift with word count and bounds it', () => {
    const big = railNodeShift(100, 100, 'is-right');
    const small = railNodeShift(10, 100, 'is-right');
    expect(big).toBe(RAIL_CURVE_MAX_SHIFT);
    expect(small).toBeGreaterThan(0);
    expect(small).toBeLessThan(big);
    expect(railNodeShift(50, 100, 'is-left')).toBe(-railNodeShift(50, 100, 'is-right'));
  });

  it('keeps a minimal swing for zero words and survives a zero max', () => {
    expect(railNodeShift(0, 100, 'is-right')).toBe(8);
    expect(railNodeShift(0, 0, 'is-left')).toBe(-8);
    expect(railNodeShift(999, 100, 'is-right')).toBe(RAIL_CURVE_MAX_SHIFT);
  });

  it('builds a smooth path with vertical tangents at every anchor', () => {
    const d = buildSmoothPath([
      { x: 10, y: 0 },
      { x: 30, y: 40 },
      { x: 5, y: 90 },
    ]);
    expect(d).toBe(
      'M 10.0 0.0 C 10.0 13.3 30.0 26.7 30.0 40.0 C 30.0 56.7 5.0 73.3 5.0 90.0',
    );
    // every segment's trailing control point sits straight above its anchor (vertical tangent)
    for (const m of d.matchAll(/C ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)/g)) {
      expect(m[3]).toBe(m[5]);
    }
    expect(d).not.toContain('NaN');
    expect(d.match(/ C /g)?.length).toBe(2);
  });

  it('evaluates the curve x position at any vertical coordinate', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 100 },
    ];
    expect(curvePointAt(points, 0).x).toBe(0);
    expect(curvePointAt(points, 100).x).toBe(100);
    expect(curvePointAt(points, 50).x).toBe(50); // smoothstep midpoint
    expect(curvePointAt(points, 25).x).toBeCloseTo(15.625, 3);
    expect(curvePointAt(points, -10).x).toBe(0);
    expect(curvePointAt(points, 200).x).toBe(100);
  });

  it('handles empty and single point inputs', () => {
    expect(buildSmoothPath([])).toBe('');
    expect(buildSmoothPath([{ x: 4, y: 5 }])).toBe('M 4.0 5.0');
  });
});
