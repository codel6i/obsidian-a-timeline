import { describe, expect, it } from 'vitest';
import { buildSmoothPath, railNodeShift, RAIL_CURVE_MAX_SHIFT } from '../src/rail-curve';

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

  it('builds a cubic bezier path through every point', () => {
    const d = buildSmoothPath([
      { x: 10, y: 0 },
      { x: 30, y: 40 },
      { x: 5, y: 90 },
    ]);
    expect(d.startsWith('M 10.0 0.0')).toBe(true);
    expect(d.endsWith('5.0 90.0')).toBe(true);
    expect(d.split('C').length - 1).toBe(2);
    expect(d).not.toContain('NaN');
  });

  it('handles empty and single point inputs', () => {
    expect(buildSmoothPath([])).toBe('');
    expect(buildSmoothPath([{ x: 4, y: 5 }])).toBe('M 4.0 5.0');
  });
});
