import { describe, expect, it } from 'vitest';
import { emptyProgress, lessonState, recommendedLessonId, recordLessonAttempt, recordTestResult, summarise, MAX_ACTIVITY } from '@/progress';
import { at, ids } from './helpers';

const t1 = at('2026-12-01T10:00:00.000Z');
const t2 = at('2026-12-02T10:00:00.000Z');
const t3 = at('2026-12-03T10:00:00.000Z');

describe('recordLessonAttempt', () => {
  it('a pass completes the lesson and records bests', () => {
    const { progress, firstCompletion } = recordLessonAttempt(emptyProgress(), { lessonId: 1, wpm: 12.34, accuracy: 96.66, passed: true }, t1);
    expect(firstCompletion).toBe(true);
    expect(progress.lessons['1']).toEqual({
      attempts: 1, completed: true, completedAt: t1.toISOString(), bestWpm: 12.3, bestAccuracy: 96.7,
      lastAttemptAt: t1.toISOString(), lastPassed: true,
    });
    expect(progress.updatedAt).toBe(t1.toISOString());
  });

  it('a fail counts as an attempt but does not complete the lesson', () => {
    const { progress, firstCompletion } = recordLessonAttempt(emptyProgress(), { lessonId: 2, wpm: 5, accuracy: 70, passed: false }, t1);
    expect(firstCompletion).toBe(false);
    expect(progress.lessons['2']).toMatchObject({ attempts: 1, completed: false, lastPassed: false });
    expect(progress.lessons['2']!.completedAt).toBeUndefined();
  });

  it('retries add attempts, and a later pass completes', () => {
    let p = recordLessonAttempt(emptyProgress(), { lessonId: 3, wpm: 8, accuracy: 80, passed: false }, t1).progress;
    p = recordLessonAttempt(p, { lessonId: 3, wpm: 9, accuracy: 85, passed: false }, t2).progress;
    const out = recordLessonAttempt(p, { lessonId: 3, wpm: 11, accuracy: 94, passed: true }, t3);
    expect(out.firstCompletion).toBe(true);
    expect(out.progress.lessons['3']).toMatchObject({ attempts: 3, completed: true, completedAt: t3.toISOString() });
  });

  it('a fail after a pass keeps the lesson completed and the original completion date', () => {
    let p = recordLessonAttempt(emptyProgress(), { lessonId: 4, wpm: 15, accuracy: 95, passed: true }, t1).progress;
    p = recordLessonAttempt(p, { lessonId: 4, wpm: 6, accuracy: 60, passed: false }, t2).progress;
    expect(p.lessons['4']).toMatchObject({ completed: true, completedAt: t1.toISOString(), lastPassed: false, attempts: 2 });
  });

  it('personal bests only go up, and each one is reported', () => {
    let out = recordLessonAttempt(emptyProgress(), { lessonId: 5, wpm: 20, accuracy: 92, passed: true }, t1);
    expect(out.newBestWpm).toBe(false); // first attempt is not "new best"
    out = recordLessonAttempt(out.progress, { lessonId: 5, wpm: 18, accuracy: 97, passed: true }, t2);
    expect(out).toMatchObject({ newBestWpm: false, newBestAccuracy: true });
    expect(out.progress.lessons['5']).toMatchObject({ bestWpm: 20, bestAccuracy: 97 });
    out = recordLessonAttempt(out.progress, { lessonId: 5, wpm: 25, accuracy: 90, passed: true }, t3);
    expect(out).toMatchObject({ newBestWpm: true, newBestAccuracy: false, firstCompletion: false });
    expect(out.progress.lessons['5']).toMatchObject({ bestWpm: 25, bestAccuracy: 97 });
  });

  it('does not change the progress object it was given', () => {
    const before = emptyProgress();
    recordLessonAttempt(before, { lessonId: 1, wpm: 10, accuracy: 90, passed: true }, t1);
    expect(before).toEqual(emptyProgress());
  });

  it('keeps only the newest activity entries, newest first', () => {
    let p = emptyProgress();
    for (let i = 0; i < MAX_ACTIVITY + 5; i++) {
      p = recordLessonAttempt(p, { lessonId: 1, wpm: i, accuracy: 90, passed: true }, new Date(Date.UTC(2026, 11, 1, 0, i))).progress;
    }
    expect(p.activity).toHaveLength(MAX_ACTIVITY);
    expect(p.activity[0]!.wpm).toBe(MAX_ACTIVITY + 4);
  });
});

describe('recordTestResult', () => {
  it('tracks attempts and bests, with the duration of the best speed', () => {
    let p = recordTestResult(emptyProgress(), { duration: 30, wpm: 40, accuracy: 95 }, t1);
    p = recordTestResult(p, { duration: 60, wpm: 45, accuracy: 93 }, t2);
    p = recordTestResult(p, { duration: 15, wpm: 30, accuracy: 99 }, t3);
    expect(p.tests).toEqual({ attempts: 3, bestWpm: 45, bestAccuracy: 99, bestDuration: 60 });
    expect(p.activity.map((a) => a.kind)).toEqual(['test', 'test', 'test']);
  });
});

describe('lesson states and recommendation', () => {
  it('recommends lesson 1 at the start', () => {
    const p = emptyProgress();
    expect(recommendedLessonId(p, ids)).toBe(1);
    expect(lessonState(p, 1, 1)).toBe('current');
    expect(lessonState(p, 2, 1)).toBe('upcoming');
  });

  it('recommends the first lesson that is not completed, even with gaps', () => {
    let p = emptyProgress();
    for (const id of [1, 2, 4]) p = recordLessonAttempt(p, { lessonId: id, wpm: 10, accuracy: 95, passed: true }, t1).progress;
    expect(recommendedLessonId(p, ids)).toBe(3);
    expect(lessonState(p, 4, 3)).toBe('completed');
    expect(lessonState(p, 3, 3)).toBe('current');
  });

  it('a failed attempt does not move the recommendation on', () => {
    const p = recordLessonAttempt(emptyProgress(), { lessonId: 1, wpm: 5, accuracy: 50, passed: false }, t1).progress;
    expect(recommendedLessonId(p, ids)).toBe(1);
  });

  it('returns null when everything is completed', () => {
    let p = emptyProgress();
    for (const id of ids) p = recordLessonAttempt(p, { lessonId: id, wpm: 30, accuracy: 96, passed: true }, t1).progress;
    expect(recommendedLessonId(p, ids)).toBeNull();
  });
});

describe('summarise', () => {
  it('is empty and honest with no data', () => {
    const s = summarise(emptyProgress(), ids);
    expect(s).toMatchObject({ completed: 0, total: 30, percent: 0, recommendedId: 1, bestWpm: null, bestAccuracy: null, hasActivity: false });
  });

  it('computes completion and finds the best speed and accuracy across lessons and tests', () => {
    let p = emptyProgress();
    p = recordLessonAttempt(p, { lessonId: 1, wpm: 12, accuracy: 100, passed: true }, t1).progress;
    p = recordLessonAttempt(p, { lessonId: 2, wpm: 18, accuracy: 94, passed: true }, t1).progress;
    p = recordLessonAttempt(p, { lessonId: 3, wpm: 22, accuracy: 70, passed: false }, t2).progress;
    p = recordTestResult(p, { duration: 60, wpm: 41, accuracy: 96 }, t3);
    const s = summarise(p, ids);
    expect(s.completed).toBe(2);
    expect(s.percent).toBe(7); // 2/30 = 6.67%
    expect(s.recommendedId).toBe(3);
    expect(s.bestWpm).toEqual({ value: 41, source: { kind: 'test', duration: 60 } });
    expect(s.bestAccuracy).toEqual({ value: 100, source: { kind: 'lesson', lessonId: 1 } });
    expect(s.recent[0]).toMatchObject({ kind: 'test', wpm: 41 });
  });
});

describe('saved values always stay valid', () => {
  it('caps impossible speeds and out-of-range accuracy so data survives a reload', async () => {
    const { validateProgress, MAX_WPM } = await import('@/progress');
    let p = recordLessonAttempt(emptyProgress(), { lessonId: 1, wpm: 5000, accuracy: 120, passed: true }, t1).progress;
    p = recordTestResult(p, { duration: 15, wpm: Number.POSITIVE_INFINITY, accuracy: -3 }, t2);
    expect(p.lessons['1']).toMatchObject({ bestWpm: MAX_WPM, bestAccuracy: 100 });
    expect(p.tests).toMatchObject({ bestWpm: MAX_WPM, bestAccuracy: 0 });
    expect(validateProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });
});
