import { beginnerLessons } from './beginner';
import { intermediateLessons } from './intermediate';
import { advancedLessons } from './advanced';
import type { Lesson, Level } from './types';

export type { Exercise, Lesson, Level } from './types';
export { levelNames } from './types';

/** All 30 lessons in course order. */
export const lessons: readonly Lesson[] = [...beginnerLessons, ...intermediateLessons, ...advancedLessons];

export const levels: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

export function getLessonBySlug(slug: string): Lesson | undefined {
  return lessons.find((l) => l.slug === slug);
}

/** Previous and next lesson in course order (undefined at either end). */
export function neighbours(lesson: Lesson): { prev?: Lesson; next?: Lesson } {
  const i = lessons.indexOf(lesson);
  return { prev: lessons[i - 1], next: lessons[i + 1] };
}

/**
 * Every character a learner may type by the end of `lessonId`:
 * keys introduced so far, plus capitals once "shift" has been taught.
 */
export function allowedCharsUpTo(lessonId: number): Set<string> {
  const allowed = new Set<string>();
  let shift = false;
  for (const l of lessons) {
    if (l.id > lessonId) break;
    for (const k of l.newKeys) {
      if (k === 'shift') shift = true;
      else allowed.add(k);
    }
  }
  if (shift) for (const ch of [...allowed]) if (/[a-z]/.test(ch)) allowed.add(ch.toUpperCase());
  return allowed;
}

/** Display text for the keys introduced in a lesson, e.g. "f j space". */
export function formatKeys(keys: readonly string[]): string {
  return keys.map((k) => (k === ' ' ? 'space' : k === 'shift' ? 'Shift' : k)).join('  ');
}
