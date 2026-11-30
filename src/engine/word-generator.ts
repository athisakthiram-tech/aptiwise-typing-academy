import type { RandomFn } from './types';

/**
 * Small deterministic random generator (mulberry32).
 * The same seed always gives the same sequence, which keeps server and
 * browser output identical and makes tests exact.
 */
export function seededRandom(seed: number): RandomFn {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export interface GenerateOptions {
  /** Word list to draw from (lowercase, no punctuation in Phase 2). */
  source: readonly string[];
  count: number;
  random: RandomFn;
  /** Words already shown, so a continued list doesn't repeat them right away. */
  previous?: readonly string[];
  /** A word won't appear again within this many words (when the list is big enough). */
  noRepeatWindow?: number;
}

/**
 * Picks `count` words at random. A word is not repeated within the last
 * `noRepeatWindow` words, so the text never reads "the the".
 */
export function generateWords({ source, count, random, previous = [], noRepeatWindow = 10 }: GenerateOptions): string[] {
  if (source.length === 0 || count <= 0) return [];
  const window = Math.min(noRepeatWindow, source.length - 1);
  const recent = previous.slice(-window);
  const out: string[] = [];

  for (let i = 0; i < count; i++) {
    let word = source[Math.floor(random() * source.length)] as string;
    // Walk forward through the list until we find a word not used recently.
    for (let tries = 0; window > 0 && recent.includes(word) && tries < source.length; tries++) {
      word = source[(source.indexOf(word) + 1) % source.length] as string;
    }
    out.push(word);
    if (window > 0) {
      recent.push(word);
      if (recent.length > window) recent.shift();
    }
  }
  return out;
}
