import type { TestResult } from './types';

/** What a learner must reach to pass a lesson. */
export interface MasteryCriteria {
  /** Minimum accuracy in percent (keystroke accuracy). */
  minAccuracy: number;
  /** Minimum net WPM. 0 = no speed requirement. */
  minWpm: number;
}

export interface WeakKey {
  char: string;
  misses: number;
}

export interface Assessment {
  passed: boolean;
  accuracyOk: boolean;
  speedOk: boolean;
  /** Rounded values, exactly as shown to the learner. */
  accuracy: number;
  wpm: number;
  /** Characters with the most mistakes, most-missed first (max 3). */
  weakKeys: WeakKey[];
}

/**
 * Decides whether a lesson result meets its criteria.
 * Values are rounded before comparing, the same way the results screen shows
 * them, so a learner who sees "90%" never fails a 90% target.
 */
export function assessResult(result: TestResult, criteria: MasteryCriteria): Assessment {
  const accuracy = Math.round(result.accuracy);
  const wpm = Math.round(result.netWpm);
  const accuracyOk = accuracy >= criteria.minAccuracy;
  const speedOk = wpm >= criteria.minWpm;
  return { passed: accuracyOk && speedOk, accuracyOk, speedOk, accuracy, wpm, weakKeys: weakKeys(result.missedChars) };
}

/** Top `limit` characters by number of mistakes; ties keep keyboard-text order. */
export function weakKeys(missed: Readonly<Record<string, number>>, limit = 3): WeakKey[] {
  return Object.entries(missed)
    .filter(([, n]) => n > 0)
    .map(([char, misses]) => ({ char, misses }))
    .sort((a, b) => b.misses - a.misses)
    .slice(0, limit);
}
