import { describe, expect, it } from 'vitest';
import { generateWords, seededRandom } from '@/engine';
import { englishWords } from '@/content/words/english';

describe('seededRandom', () => {
  it('is repeatable and in [0, 1)', () => {
    const a = seededRandom(9), b = seededRandom(9);
    for (let i = 0; i < 500; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('generateWords', () => {
  it('returns the requested count from the source', () => {
    const words = generateWords({ source: englishWords, count: 300, random: seededRandom(1) });
    expect(words).toHaveLength(300);
    words.forEach((w) => expect(englishWords).toContain(w));
  });

  it('is deterministic with an injected random function', () => {
    const a = generateWords({ source: englishWords, count: 50, random: seededRandom(42) });
    const b = generateWords({ source: englishWords, count: 50, random: seededRandom(42) });
    expect(a).toEqual(b);
    expect(a).not.toEqual(generateWords({ source: englishWords, count: 50, random: seededRandom(43) }));
  });

  it('never repeats a word within the no-repeat window', () => {
    for (let seed = 0; seed < 30; seed++) {
      const words = generateWords({ source: englishWords, count: 400, random: seededRandom(seed) });
      for (let i = 0; i < words.length; i++) {
        expect(words.slice(Math.max(0, i - 10), i)).not.toContain(words[i]);
      }
    }
  });

  it('even a constant random source does not produce repeats', () => {
    const words = generateWords({ source: englishWords, count: 30, random: () => 0 });
    expect(new Set(words.slice(0, 11)).size).toBe(11);
  });

  it('continues without repeating the previous words', () => {
    const first = generateWords({ source: ['a', 'b', 'c', 'd'], count: 3, random: () => 0 });
    const next = generateWords({ source: ['a', 'b', 'c', 'd'], count: 1, random: () => 0, previous: first });
    expect(first).not.toContain(next[0]);
  });

  it('handles empty input', () => {
    expect(generateWords({ source: [], count: 5, random: Math.random })).toEqual([]);
    expect(generateWords({ source: englishWords, count: 0, random: Math.random })).toEqual([]);
  });
});

describe('englishWords list', () => {
  it('is lowercase letters only, unique, and large enough', () => {
    englishWords.forEach((w) => expect(w).toMatch(/^[a-z]+$/));
    expect(new Set(englishWords).size).toBe(englishWords.length);
    expect(englishWords.length).toBeGreaterThanOrEqual(200);
  });
});
