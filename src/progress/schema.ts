/**
 * Shape of saved learning progress, and validation of anything read back.
 * Only results are stored: no names, no typed text, nothing about the device.
 */

export const CURRENT_VERSION = 1;
export const STORAGE_KEY = 'aptiwise-type:progress';
/** Where unreadable data is copied before starting fresh, so nothing is silently lost. */
export const BACKUP_KEY = 'aptiwise-type:progress:backup';
/** Recent activity kept on the device. */
export const MAX_ACTIVITY = 20;
export const LESSON_COUNT = 30;

export interface LessonProgress {
  /** Finished assessments (passed or not). */
  attempts: number;
  /** True once the assessment has been passed; never goes back to false. */
  completed: boolean;
  completedAt?: string;
  bestWpm: number;
  bestAccuracy: number;
  lastAttemptAt: string;
  lastPassed: boolean;
}

export interface TestProgress {
  attempts: number;
  bestWpm: number;
  bestAccuracy: number;
  /** Test length (seconds) of the best-WPM result. */
  bestDuration?: number;
}

export type ActivityEntry =
  | { kind: 'lesson'; lessonId: number; wpm: number; accuracy: number; passed: boolean; at: string }
  | { kind: 'test'; duration: number; wpm: number; accuracy: number; at: string };

export interface Progress {
  version: typeof CURRENT_VERSION;
  updatedAt: string | null;
  /** Keyed by lesson id ("1".."30"). */
  lessons: Record<string, LessonProgress>;
  tests: TestProgress;
  /** Newest first. */
  activity: ActivityEntry[];
}

export function emptyProgress(): Progress {
  return { version: CURRENT_VERSION, updatedAt: null, lessons: {}, tests: { attempts: 0, bestWpm: 0, bestAccuracy: 0 }, activity: [] };
}

// ── validation helpers ─────────────────────────────────────────

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDate = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1e7;
/** WPM: finite, 0–400 (anything above is not human typing and is treated as bad data). */
const isWpm = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 400;
const isPercent = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
const isLessonId = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= LESSON_COUNT;

function validLesson(v: unknown): LessonProgress | null {
  if (!isObject(v)) return null;
  const { attempts, completed, completedAt, bestWpm, bestAccuracy, lastAttemptAt, lastPassed } = v;
  if (!isCount(attempts) || attempts < 1 || typeof completed !== 'boolean' || !isWpm(bestWpm) || !isPercent(bestAccuracy)
    || !isDate(lastAttemptAt) || typeof lastPassed !== 'boolean') return null;
  if (completed && !isDate(completedAt)) return null;
  return { attempts, completed, ...(completed ? { completedAt: completedAt as string } : {}), bestWpm, bestAccuracy, lastAttemptAt, lastPassed };
}

function validTests(v: unknown): TestProgress | null {
  if (!isObject(v)) return null;
  const { attempts, bestWpm, bestAccuracy, bestDuration } = v;
  if (!isCount(attempts) || !isWpm(bestWpm) || !isPercent(bestAccuracy)) return null;
  if (bestDuration !== undefined && !isCount(bestDuration)) return null;
  return { attempts, bestWpm, bestAccuracy, ...(bestDuration !== undefined ? { bestDuration } : {}) };
}

function validActivity(v: unknown): ActivityEntry | null {
  if (!isObject(v) || !isWpm(v.wpm) || !isPercent(v.accuracy) || !isDate(v.at)) return null;
  if (v.kind === 'lesson' && isLessonId(v.lessonId) && typeof v.passed === 'boolean') {
    return { kind: 'lesson', lessonId: v.lessonId, wpm: v.wpm, accuracy: v.accuracy, passed: v.passed, at: v.at };
  }
  if (v.kind === 'test' && isCount(v.duration) && v.duration > 0) {
    return { kind: 'test', duration: v.duration, wpm: v.wpm, accuracy: v.accuracy, at: v.at };
  }
  return null;
}

/**
 * Checks data that claims to be the current version.
 * The top-level shape must be right, or the whole thing is rejected (null).
 * Individual bad entries inside it are dropped, so one bad record never
 * costs the learner everything else.
 */
export function validateProgress(raw: unknown): Progress | null {
  if (!isObject(raw) || raw.version !== CURRENT_VERSION) return null;
  if (!isObject(raw.lessons) || !Array.isArray(raw.activity)) return null;
  if (raw.updatedAt !== null && !isDate(raw.updatedAt)) return null;

  const lessons: Record<string, LessonProgress> = {};
  for (const [id, entry] of Object.entries(raw.lessons)) {
    const lesson = validLesson(entry);
    if (lesson && isLessonId(Number(id)) && String(Number(id)) === id) lessons[id] = lesson;
  }
  const activity = raw.activity.map(validActivity).filter((a): a is ActivityEntry => a !== null).slice(0, MAX_ACTIVITY);
  const tests = validTests(raw.tests) ?? emptyProgress().tests;

  return { version: CURRENT_VERSION, updatedAt: raw.updatedAt as string | null, lessons, tests, activity };
}
