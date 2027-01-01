// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/util';

describe('debounce', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs once after the quiet period', () => {
    vi.useFakeTimers();
    let calls = 0;
    const fn = debounce(() => {
      calls += 1;
    }, 100);
    fn();
    fn();
    fn();
    expect(calls).toBe(0);
    vi.advanceTimersByTime(99);
    expect(calls).toBe(0);
    vi.advanceTimersByTime(1);
    expect(calls).toBe(1);
  });

  it('passes the latest arguments', () => {
    vi.useFakeTimers();
    const seen: string[] = [];
    const fn = debounce((value: string) => seen.push(value), 50);
    fn('a');
    fn('b');
    vi.advanceTimersByTime(50);
    expect(seen).toEqual(['b']);
  });
});
