import { describe, expect, it } from 'vitest';
import { assessResult, weakKeys, type TestResult } from '@/engine';

const result = (over: Partial<TestResult> = {}): TestResult => ({
  netWpm: 20, rawWpm: 22, accuracy: 95, consistency: 80, correctChars: 100, totalKeystrokes: 105,
  correctKeystrokes: 100, incorrectKeystrokes: 5, elapsedMs: 60_000, wpmPerSecond: [], missedChars: {}, ...over,
});

describe('assessResult', () => {
  it('passes when both targets are met', () => {
    expect(assessResult(result(), { minAccuracy: 90, minWpm: 10 }).passed).toBe(true);
  });

  it('fails on accuracy alone', () => {
    const a = assessResult(result({ accuracy: 88 }), { minAccuracy: 90, minWpm: 10 });
    expect(a).toMatchObject({ passed: false, accuracyOk: false, speedOk: true });
  });

  it('fails on speed alone', () => {
    const a = assessResult(result({ netWpm: 9.4 }), { minAccuracy: 90, minWpm: 10 });
    expect(a).toMatchObject({ passed: false, accuracyOk: true, speedOk: false, wpm: 9 });
  });

  it('compares rounded values, as shown on screen', () => {
    expect(assessResult(result({ accuracy: 89.5 }), { minAccuracy: 90, minWpm: 0 }).passed).toBe(true);
    expect(assessResult(result({ accuracy: 89.49 }), { minAccuracy: 90, minWpm: 0 }).passed).toBe(false);
    expect(assessResult(result({ netWpm: 9.5 }), { minAccuracy: 0, minWpm: 10 }).passed).toBe(true);
  });

  it('a zero speed target never fails on speed', () => {
    expect(assessResult(result({ netWpm: 0.2 }), { minAccuracy: 90, minWpm: 0 }).speedOk).toBe(true);
  });
});

describe('weakKeys', () => {
  it('lists the most-missed characters first, up to three', () => {
    expect(weakKeys({ a: 1, e: 4, r: 2, t: 3 })).toEqual([
      { char: 'e', misses: 4 }, { char: 't', misses: 3 }, { char: 'r', misses: 2 },
    ]);
  });
  it('is empty with no mistakes', () => {
    expect(weakKeys({})).toEqual([]);
    expect(weakKeys({ a: 0 })).toEqual([]);
  });
});
