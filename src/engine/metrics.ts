/**
 * Typing metrics. Pure functions: same input, same output, no clock, no DOM.
 *
 * A "word" is the standard 5 characters (spaces included), so
 * 250 characters in one minute = 50 WPM.
 */

export const CHARS_PER_WORD = 5;
const MS_PER_MINUTE = 60_000;

/** Characters ÷ 5 ÷ minutes. Returns 0 for zero or negative time. */
export function wpm(chars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || chars <= 0) return 0;
  return chars / CHARS_PER_WORD / (elapsedMs / MS_PER_MINUTE);
}

/** Net WPM: only characters that are correct at the end count. */
export const netWpm = (correctChars: number, elapsedMs: number) => wpm(correctChars, elapsedMs);

/** Raw WPM: every character keystroke counts, including mistakes and deleted ones. */
export const rawWpm = (totalKeystrokes: number, elapsedMs: number) => wpm(totalKeystrokes, elapsedMs);

/**
 * Accuracy in percent: correct keystrokes ÷ all character keystrokes × 100.
 * Keystrokes are counted when typed and never removed, so a mistake that is
 * later fixed with Backspace still lowers accuracy. Returns 0 with no attempts.
 */
export function accuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 0;
  return (Math.min(correctKeystrokes, totalKeystrokes) / totalKeystrokes) * 100;
}

/**
 * Consistency in percent, from the raw WPM of each full second:
 *
 *   consistency = 100 × (1 − standard deviation ÷ mean)
 *
 * (one minus the coefficient of variation), clamped to 0–100.
 * Even pace → close to 100. Bursts and pauses → lower.
 * Returns null when there are fewer than 2 samples or nothing was typed,
 * because variation can't be measured.
 */
export function consistency(samples: readonly number[]): number | null {
  if (samples.length < 2) return null;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  if (mean <= 0) return null;
  const variance = samples.reduce((sum, s) => sum + (s - mean) ** 2, 0) / samples.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.min(Math.max(100 * (1 - cv), 0), 100);
}

/**
 * Converts per-second keystroke counts into raw WPM per second.
 * Only full seconds are used; a partial last second would look artificially slow.
 */
export function wpmPerSecond(keystrokesPerSecond: readonly number[], elapsedMs: number): number[] {
  const fullSeconds = Math.floor(elapsedMs / 1000);
  const out: number[] = [];
  for (let i = 0; i < fullSeconds; i++) out.push(wpm(keystrokesPerSecond[i] ?? 0, 1000));
  return out;
}

/** Counts positions where the typed character matches the target. */
export function countCorrectChars(target: string, typed: string): number {
  let n = 0;
  const len = Math.min(target.length, typed.length);
  for (let i = 0; i < len; i++) if (typed[i] === target[i]) n++;
  return n;
}
