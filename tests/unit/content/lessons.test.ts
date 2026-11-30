import { describe, expect, it } from 'vitest';
import { allowedCharsUpTo, formatKeys, getLessonBySlug, lessons, neighbours } from '@/content/lessons';
import { keyFor } from '@/engine';

const allTexts = (l: (typeof lessons)[number]) => [...l.exercises.map((e) => e.text), l.assessment.text];

describe('curriculum structure', () => {
  it('has exactly 30 lessons numbered 1 to 30 in order', () => {
    expect(lessons).toHaveLength(30);
    lessons.forEach((l, i) => expect(l.id).toBe(i + 1));
  });

  it('has 10 lessons per level, in order', () => {
    expect(lessons.slice(0, 10).every((l) => l.level === 'beginner')).toBe(true);
    expect(lessons.slice(10, 20).every((l) => l.level === 'intermediate')).toBe(true);
    expect(lessons.slice(20).every((l) => l.level === 'advanced')).toBe(true);
  });

  it('has unique, URL-safe slugs and unique titles', () => {
    const slugs = lessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(30);
    slugs.forEach((s) => expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
    expect(new Set(lessons.map((l) => l.title)).size).toBe(30);
  });

  it('every lesson has real content', () => {
    for (const l of lessons) {
      expect(l.objective.length, `lesson ${l.id} objective`).toBeGreaterThan(30);
      expect(l.explanation.length, `lesson ${l.id} explanation`).toBeGreaterThanOrEqual(2);
      expect(l.fingerTips.length, `lesson ${l.id} finger tips`).toBeGreaterThanOrEqual(2);
      expect(l.exercises.length, `lesson ${l.id} exercises`).toBeGreaterThanOrEqual(1);
      expect(l.exercises.length + 1, `lesson ${l.id} steps`).toBeGreaterThanOrEqual(2);
      allTexts(l).forEach((t) => {
        expect(t, `lesson ${l.id}`).toBe(t.trim());
        expect(t, `lesson ${l.id} double spaces`).not.toMatch(/ {2}/);
      });
    }
  });

  it('no two lessons share an assessment text, and no exercise is repeated', () => {
    expect(new Set(lessons.map((l) => l.assessment.text)).size).toBe(30);
    const exercises = lessons.flatMap((l) => l.exercises.map((e) => e.text));
    expect(new Set(exercises).size).toBe(exercises.length);
  });
});

describe('progression', () => {
  it('every lesson only uses keys that have already been taught', () => {
    for (const l of lessons) {
      const allowed = allowedCharsUpTo(l.id);
      for (const text of allTexts(l)) {
        const bad = [...new Set(Array.from(text).filter((ch) => !allowed.has(ch)))];
        expect(bad, `lesson ${l.id} uses untaught keys in "${text}"`).toEqual([]);
      }
    }
  });

  it('each new key is actually practised in the lesson that introduces it', () => {
    for (const l of lessons) {
      const text = allTexts(l).join('');
      for (const k of l.newKeys) {
        if (k === 'shift') expect(text, `lesson ${l.id}`).toMatch(/[A-Z]/);
        else expect(text.includes(k), `lesson ${l.id} never practises "${k}"`).toBe(true);
      }
    }
  });

  it('no key is introduced twice', () => {
    const keys = lessons.flatMap((l) => l.newKeys);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('by the end every letter, digit and taught symbol is covered', () => {
    const all = allowedCharsUpTo(30);
    for (const ch of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') expect(all.has(ch)).toBe(true);
    for (const ch of ` ;,.'?!-:"()@#$%&`) expect(all.has(ch)).toBe(true);
  });

  it('every character used can be found on the finger map', () => {
    const used = new Set(lessons.flatMap(allTexts).join(''));
    used.forEach((ch) => expect(keyFor(ch), `no finger for "${ch}"`).not.toBeNull());
  });

  it('assessments get longer as the course goes on', () => {
    const avg = (from: number, to: number) =>
      lessons.slice(from, to).reduce((s, l) => s + l.assessment.text.length, 0) / (to - from);
    expect(avg(10, 20)).toBeGreaterThan(avg(0, 10));
    expect(avg(20, 30)).toBeGreaterThan(avg(10, 20));
  });
});

describe('completion criteria', () => {
  it('uses the agreed accuracy target for each level', () => {
    const target = { beginner: 90, intermediate: 93, advanced: 95 } as const;
    lessons.forEach((l) => expect(l.assessment.minAccuracy, `lesson ${l.id}`).toBe(target[l.level]));
  });

  it('has no speed target in the first five lessons', () => {
    lessons.slice(0, 5).forEach((l) => expect(l.assessment.minWpm).toBe(0));
  });

  it('speed targets never go down from one lesson to the next, and stay realistic', () => {
    for (let i = 1; i < lessons.length; i++) {
      expect(lessons[i]!.assessment.minWpm, `lesson ${i + 1}`).toBeGreaterThanOrEqual(
        lessons[i - 1]!.assessment.minWpm - (lessons[i]!.newKeys.some((k) => /\d/.test(k)) ? 10 : 0),
      );
      expect(lessons[i]!.assessment.minWpm).toBeLessThanOrEqual(30);
    }
  });
});

describe('helpers', () => {
  it('finds lessons by slug and links neighbours', () => {
    const l = getLessonBySlug('top-row-e-and-i')!;
    expect(l.id).toBe(7);
    expect(neighbours(l).prev?.id).toBe(6);
    expect(neighbours(l).next?.id).toBe(8);
    expect(neighbours(lessons[0]!).prev).toBeUndefined();
    expect(neighbours(lessons[29]!).next).toBeUndefined();
    expect(getLessonBySlug('nope')).toBeUndefined();
  });

  it('allows capitals only after the Shift lesson', () => {
    expect(allowedCharsUpTo(17).has('A')).toBe(false);
    expect(allowedCharsUpTo(18).has('A')).toBe(true);
  });

  it('formats keys for display', () => {
    expect(formatKeys(['f', 'j', ' '])).toBe('f  j  space');
    expect(formatKeys(['shift'])).toBe('Shift');
  });
});
