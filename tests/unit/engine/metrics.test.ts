import { describe, expect, it } from 'vitest';
import { accuracy, consistency, countCorrectChars, netWpm, rawWpm, wpm, wpmPerSecond } from '@/engine';

describe('wpm', () => {
  it('uses 5 characters per word', () => {
    expect(wpm(250, 60_000)).toBe(50);
    expect(wpm(50, 15_000)).toBe(40);
    expect(wpm(100, 120_000)).toBe(10);
  });
  it('is 0 for zero or negative time, and zero characters', () => {
    expect(wpm(100, 0)).toBe(0);
    expect(wpm(100, -5)).toBe(0);
    expect(wpm(0, 60_000)).toBe(0);
  });
  it('net and raw use the same formula with different inputs', () => {
    expect(netWpm(200, 60_000)).toBe(40);
    expect(rawWpm(300, 60_000)).toBe(60);
  });
});

describe('accuracy', () => {
  it('is correct ÷ total × 100', () => {
    expect(accuracy(95, 100)).toBe(95);
    expect(accuracy(1, 3)).toBeCloseTo(33.333, 2);
    expect(accuracy(10, 10)).toBe(100);
  });
  it('is 0 with no attempts (no divide-by-zero)', () => {
    expect(accuracy(0, 0)).toBe(0);
  });
  it('never exceeds 100', () => {
    expect(accuracy(12, 10)).toBe(100);
  });
});

describe('consistency', () => {
  it('is 100 for a perfectly even pace', () => {
    expect(consistency([60, 60, 60, 60])).toBe(100);
  });
  it('follows 100 × (1 − stddev ÷ mean)', () => {
    // mean 50, population stddev 10 → cv 0.2 → 80
    expect(consistency([40, 60, 40, 60])).toBeCloseTo(80, 10);
  });
  it('drops with uneven typing and is clamped at 0', () => {
    expect(consistency([0, 0, 0, 120])!).toBe(0);
    expect(consistency([50, 70])!).toBeLessThan(consistency([58, 62])!);
  });
  it('returns null when it cannot be measured', () => {
    expect(consistency([])).toBeNull();
    expect(consistency([80])).toBeNull();
    expect(consistency([0, 0, 0])).toBeNull();
  });
});

describe('wpmPerSecond', () => {
  it('converts keystrokes per second to WPM and drops the partial last second', () => {
    expect(wpmPerSecond([5, 10, 3], 2_500)).toEqual([60, 120]);
  });
  it('treats seconds with no keystrokes as 0', () => {
    expect(wpmPerSecond([5], 3_000)).toEqual([60, 0, 0]);
  });
});

describe('countCorrectChars', () => {
  it('compares position by position', () => {
    expect(countCorrectChars('the cat', 'thx c')).toBe(4);
    expect(countCorrectChars('abc', '')).toBe(0);
  });
});
