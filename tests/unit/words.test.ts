import { describe, expect, it } from 'vitest';
import { pickWords, seededRandom } from '@/lib/words';
import { englishWords } from '@/content/words/english';

describe('seededRandom', () => {
  it('returns the same sequence for the same seed', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('returns numbers between 0 (inclusive) and 1 (exclusive)', () => {
    const r = seededRandom(7);
    for (let i = 0; i < 1000; i++) {
      const n = r();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });
});

describe('pickWords', () => {
  it('returns the requested number of words from the list', () => {
    const words = pickWords(englishWords, 40, 1);
    expect(words).toHaveLength(40);
    words.forEach((w) => expect(englishWords).toContain(w));
  });

  it('is deterministic for a seed and changes with a new seed', () => {
    expect(pickWords(englishWords, 20, 5)).toEqual(pickWords(englishWords, 20, 5));
    expect(pickWords(englishWords, 20, 5)).not.toEqual(pickWords(englishWords, 20, 6));
  });

  it('never repeats the same word twice in a row', () => {
    for (let seed = 0; seed < 50; seed++) {
      const words = pickWords(englishWords, 100, seed);
      for (let i = 1; i < words.length; i++) expect(words[i]).not.toBe(words[i - 1]);
    }
  });

  it('handles empty input safely', () => {
    expect(pickWords([], 10, 1)).toEqual([]);
    expect(pickWords(englishWords, 0, 1)).toEqual([]);
  });
});

describe('englishWords', () => {
  it('contains only lowercase letters with no duplicates', () => {
    englishWords.forEach((w) => expect(w).toMatch(/^[a-z]+$/));
    expect(new Set(englishWords).size).toBe(englishWords.length);
  });
});
