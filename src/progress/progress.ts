import { MAX_ACTIVITY, type ActivityEntry, type LessonProgress, type Progress } from './schema';

/** Values are stored rounded to one decimal, which is all the UI ever shows. */
const r1 = (n: number) => Math.round(n * 10) / 10;
/**
 * Highest speed that is saved. Nobody types this fast; anything above it
 * (e.g. automated input) is capped so saved data always passes validation.
 */
export const MAX_WPM = 400;
const wpmValue = (n: number) => r1(Math.min(Math.max(n, 0), MAX_WPM));
const pctValue = (n: number) => r1(Math.min(Math.max(n, 0), 100));

export interface LessonAttempt {
  lessonId: number;
  wpm: number;
  accuracy: number;
  passed: boolean;
}

export interface TestAttempt {
  /** Test length in seconds. */
  duration: number;
  wpm: number;
  accuracy: number;
}

/** What changed, so the UI can mention a new personal best. */
export interface AttemptOutcome {
  progress: Progress;
  newBestWpm: boolean;
  newBestAccuracy: boolean;
  firstCompletion: boolean;
}

const addActivity = (list: ActivityEntry[], entry: ActivityEntry) => [entry, ...list].slice(0, MAX_ACTIVITY);

/**
 * Records one finished lesson assessment. Pure: returns new progress.
 * - attempts always go up by one
 * - bests only ever go up
 * - "completed" is set by the first pass and never removed by a later fail
 */
export function recordLessonAttempt(progress: Progress, attempt: LessonAttempt, now: Date): AttemptOutcome {
  const at = now.toISOString();
  const wpm = wpmValue(attempt.wpm);
  const accuracy = pctValue(attempt.accuracy);
  const key = String(attempt.lessonId);
  const prev: LessonProgress | undefined = progress.lessons[key];

  const firstCompletion = attempt.passed && !prev?.completed;
  const next: LessonProgress = {
    attempts: (prev?.attempts ?? 0) + 1,
    completed: Boolean(prev?.completed) || attempt.passed,
    bestWpm: Math.max(prev?.bestWpm ?? 0, wpm),
    bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
    lastAttemptAt: at,
    lastPassed: attempt.passed,
  };
  const completedAt = prev?.completedAt ?? (attempt.passed ? at : undefined);
  if (next.completed && completedAt) next.completedAt = completedAt;

  return {
    progress: {
      ...progress,
      updatedAt: at,
      lessons: { ...progress.lessons, [key]: next },
      activity: addActivity(progress.activity, { kind: 'lesson', lessonId: attempt.lessonId, wpm, accuracy, passed: attempt.passed, at }),
    },
    newBestWpm: prev !== undefined && wpm > prev.bestWpm,
    newBestAccuracy: prev !== undefined && accuracy > prev.bestAccuracy,
    firstCompletion,
  };
}

/** Records one finished typing test. Pure. */
export function recordTestResult(progress: Progress, attempt: TestAttempt, now: Date): Progress {
  const at = now.toISOString();
  const wpm = wpmValue(attempt.wpm);
  const accuracy = pctValue(attempt.accuracy);
  const t = progress.tests;
  const better = wpm > t.bestWpm;
  return {
    ...progress,
    updatedAt: at,
    tests: {
      attempts: t.attempts + 1,
      bestWpm: better ? wpm : t.bestWpm,
      bestAccuracy: Math.max(t.bestAccuracy, accuracy),
      ...(better ? { bestDuration: attempt.duration } : t.bestDuration !== undefined ? { bestDuration: t.bestDuration } : {}),
    },
    activity: addActivity(progress.activity, { kind: 'test', duration: attempt.duration, wpm, accuracy, at }),
  };
}

export type LessonState = 'completed' | 'current' | 'upcoming';

/** The first lesson (by id, in course order) that isn't completed, or null when all are done. */
export function recommendedLessonId(progress: Progress, lessonIds: readonly number[]): number | null {
  return lessonIds.find((id) => !progress.lessons[String(id)]?.completed) ?? null;
}

export function lessonState(progress: Progress, lessonId: number, recommendedId: number | null): LessonState {
  if (progress.lessons[String(lessonId)]?.completed) return 'completed';
  return lessonId === recommendedId ? 'current' : 'upcoming';
}

export interface Best {
  value: number;
  /** Where it came from, e.g. { kind: 'lesson', lessonId: 7 } or { kind: 'test', duration: 60 }. */
  source: { kind: 'lesson'; lessonId: number } | { kind: 'test'; duration?: number };
}

export interface Summary {
  completed: number;
  total: number;
  /** 0–100, whole number. */
  percent: number;
  recommendedId: number | null;
  bestWpm: Best | null;
  bestAccuracy: Best | null;
  recent: ActivityEntry[];
  hasActivity: boolean;
}

/** Everything the dashboard shows, computed only from saved data. */
export function summarise(progress: Progress, lessonIds: readonly number[], recentCount = 8): Summary {
  const completed = lessonIds.filter((id) => progress.lessons[String(id)]?.completed).length;
  const total = lessonIds.length;

  let bestWpm: Best | null = null;
  let bestAccuracy: Best | null = null;
  for (const id of lessonIds) {
    const l = progress.lessons[String(id)];
    if (!l) continue;
    if (l.bestWpm > 0 && (!bestWpm || l.bestWpm > bestWpm.value)) bestWpm = { value: l.bestWpm, source: { kind: 'lesson', lessonId: id } };
    if (l.bestAccuracy > 0 && (!bestAccuracy || l.bestAccuracy > bestAccuracy.value)) bestAccuracy = { value: l.bestAccuracy, source: { kind: 'lesson', lessonId: id } };
  }
  const t = progress.tests;
  if (t.attempts > 0 && t.bestWpm > 0 && (!bestWpm || t.bestWpm > bestWpm.value)) bestWpm = { value: t.bestWpm, source: { kind: 'test', duration: t.bestDuration } };
  if (t.attempts > 0 && t.bestAccuracy > 0 && (!bestAccuracy || t.bestAccuracy > bestAccuracy.value)) bestAccuracy = { value: t.bestAccuracy, source: { kind: 'test' } };

  return {
    completed,
    total,
    percent: total ? Math.round((completed / total) * 100) : 0,
    recommendedId: recommendedLessonId(progress, lessonIds),
    bestWpm,
    bestAccuracy,
    recent: progress.activity.slice(0, recentCount),
    hasActivity: progress.activity.length > 0 || Object.keys(progress.lessons).length > 0,
  };
}
