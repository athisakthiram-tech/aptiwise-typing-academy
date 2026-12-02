import { describe, expect, it } from 'vitest';
import {
  BACKUP_KEY, CURRENT_VERSION, STORAGE_KEY, ProgressStore, emptyProgress, parseStoredProgress,
  recordLessonAttempt, validateProgress,
} from '@/progress';
import { memoryStorage } from './helpers';

const now = new Date('2026-12-01T10:00:00.000Z');
const passed = (p = emptyProgress(), lessonId = 1) => recordLessonAttempt(p, { lessonId, wpm: 15, accuracy: 95, passed: true }, now).progress;

describe('ProgressStore: saving and restoring', () => {
  it('starts empty when nothing is saved', () => {
    const { storage } = memoryStorage();
    const s = new ProgressStore(storage).getState();
    expect(s).toMatchObject({ persistent: true, loadStatus: 'empty' });
    expect(s.progress).toEqual(emptyProgress());
  });

  it('saves immediately on every update', () => {
    const { storage, data } = memoryStorage();
    const store = new ProgressStore(storage);
    store.update((p) => passed(p));
    expect(JSON.parse(data.get(STORAGE_KEY)!).lessons['1'].completed).toBe(true);
  });

  it('a new store (like a page refresh) restores what was saved', () => {
    const { storage } = memoryStorage();
    new ProgressStore(storage).update((p) => passed(passed(p, 1), 2));
    const restored = new ProgressStore(storage).getState();
    expect(restored.loadStatus).toBe('ok');
    expect(Object.keys(restored.progress.lessons)).toEqual(['1', '2']);
  });

  it('notifies subscribers', () => {
    const store = new ProgressStore(memoryStorage().storage);
    let calls = 0;
    store.subscribe(() => calls++);
    store.update((p) => passed(p));
    expect(calls).toBe(1);
  });

  it('reload() picks up changes made by another tab', () => {
    const { storage } = memoryStorage();
    const tabA = new ProgressStore(storage);
    const tabB = new ProgressStore(storage);
    tabA.update((p) => passed(p));
    tabB.reload();
    expect(tabB.getState().progress.lessons['1']?.completed).toBe(true);
  });
});

describe('ProgressStore: unavailable storage never crashes', () => {
  it('works in memory with no storage at all', () => {
    const store = new ProgressStore(null);
    store.update((p) => passed(p));
    expect(store.getState()).toMatchObject({ persistent: false });
    expect(store.getState().progress.lessons['1']?.completed).toBe(true);
  });

  it('handles storage that throws on read', () => {
    const m = memoryStorage();
    m.flags.failReads = true;
    const store = new ProgressStore(m.storage);
    expect(store.getState()).toMatchObject({ persistent: false, loadStatus: 'empty' });
  });

  it('handles storage that throws on write (full or blocked) and keeps progress in memory', () => {
    const m = memoryStorage();
    const store = new ProgressStore(m.storage);
    m.flags.failWrites = true;
    expect(() => store.update((p) => passed(p))).not.toThrow();
    expect(store.getState().persistent).toBe(false);
    expect(store.getState().progress.lessons['1']?.completed).toBe(true);
    m.flags.failWrites = false;
    store.update((p) => passed(p, 2));
    expect(store.getState().persistent).toBe(true);
  });
});

describe('ProgressStore: corrupted data', () => {
  for (const [name, raw] of [
    ['not JSON', '{oops'],
    ['an array', '[1,2,3]'],
    ['a string', '"hello"'],
    ['no version', '{"lessons":{}}'],
    ['version 0', '{"version":0,"lessons":{},"activity":[]}'],
    ['wrong shape', JSON.stringify({ version: 1, lessons: 'all of them', activity: [] })],
  ] as const) {
    it(`backs up and starts fresh when the data is ${name}`, () => {
      const { storage, data } = memoryStorage({ [STORAGE_KEY]: raw });
      const s = new ProgressStore(storage).getState();
      expect(s.loadStatus).toBe('corrupt');
      expect(s.progress).toEqual(emptyProgress());
      expect(data.get(BACKUP_KEY)).toBe(raw);
      expect(data.has(STORAGE_KEY)).toBe(false);
    });
  }

  it('keeps the good entries and drops bad ones inside otherwise valid data', () => {
    const good = passed();
    const raw = {
      ...good,
      lessons: {
        ...good.lessons,
        '2': { attempts: 1, completed: true, bestWpm: 999999, bestAccuracy: 50, lastAttemptAt: now.toISOString(), lastPassed: true },
        '31': good.lessons['1'],
        abc: good.lessons['1'],
        '3': { attempts: 'many' },
      },
      activity: [...good.activity, { kind: 'lesson', lessonId: 99, wpm: 1, accuracy: 1, passed: true, at: now.toISOString() }, null],
    };
    const p = validateProgress(raw)!;
    expect(Object.keys(p.lessons)).toEqual(['1']);
    expect(p.activity).toHaveLength(1);
  });

  it('rejects a completed lesson without a completion date', () => {
    const good = passed();
    const { completedAt: _, ...noDate } = good.lessons['1']!;
    expect(Object.keys(validateProgress({ ...good, lessons: { '1': noDate } })!.lessons)).toEqual([]);
  });

  it('replaces bad test stats with empty ones', () => {
    const p = validateProgress({ ...emptyProgress(), tests: { attempts: -1, bestWpm: 'fast', bestAccuracy: 200 } })!;
    expect(p.tests).toEqual(emptyProgress().tests);
  });
});

describe('versions and migration', () => {
  it('current version loads as ok', () => {
    expect(parseStoredProgress(JSON.stringify(passed())).status).toBe('ok');
  });

  it('data from a newer version is not used and never overwritten', () => {
    const future = JSON.stringify({ version: CURRENT_VERSION + 1, something: 'new' });
    const { storage, data } = memoryStorage({ [STORAGE_KEY]: future });
    const store = new ProgressStore(storage);
    expect(store.getState()).toMatchObject({ loadStatus: 'future', persistent: false });
    store.update((p) => passed(p));
    expect(data.get(STORAGE_KEY)).toBe(future);
    expect(data.has(BACKUP_KEY)).toBe(false);
  });

  it('runs migration steps in order from an older version', () => {
    // Pretend the current version is 3 and the stored data is version 1.
    const v1 = { version: 1, done: [1, 2] };
    const steps = {
      1: (d: Record<string, unknown>) => ({ ...d, version: 2, renamed: d.done }),
      2: (d: Record<string, unknown>) => ({
        version: 1, // validate against today's real schema
        updatedAt: null,
        lessons: Object.fromEntries((d.renamed as number[]).map((id) => [String(id), {
          attempts: 1, completed: true, completedAt: now.toISOString(), bestWpm: 0, bestAccuracy: 0,
          lastAttemptAt: now.toISOString(), lastPassed: true,
        }])),
        tests: { attempts: 0, bestWpm: 0, bestAccuracy: 0 },
        activity: [],
      }),
    };
    const r = parseStoredProgress(JSON.stringify(v1), steps, 3);
    expect(r.status).toBe('migrated');
    expect(Object.keys(r.progress.lessons)).toEqual(['1', '2']);
  });

  it('a missing migration step is treated as corrupt, not guessed', () => {
    expect(parseStoredProgress(JSON.stringify({ version: 1 }), {}, 2).status).toBe('corrupt');
  });

  it('a migration step that throws is treated as corrupt', () => {
    const steps = { 1: () => { throw new Error('bad'); } };
    expect(parseStoredProgress(JSON.stringify({ version: 1 }), steps, 2).status).toBe('corrupt');
  });
});

describe('reset', () => {
  it('also deletes the backup copy of unreadable data', () => {
    const { storage, data } = memoryStorage({ [STORAGE_KEY]: '{broken' });
    const store = new ProgressStore(storage);
    expect(data.has(BACKUP_KEY)).toBe(true);
    store.reset();
    expect(data.has(BACKUP_KEY)).toBe(false);
  });

  it('removes saved progress and empties the store', () => {
    const { storage, data } = memoryStorage();
    const store = new ProgressStore(storage);
    store.update((p) => passed(p));
    store.reset();
    expect(data.has(STORAGE_KEY)).toBe(false);
    expect(store.getState().progress).toEqual(emptyProgress());
    expect(new ProgressStore(storage).getState().loadStatus).toBe('empty');
  });

  it('works even when storage is unavailable', () => {
    const store = new ProgressStore(null);
    store.update((p) => passed(p));
    expect(() => store.reset()).not.toThrow();
    expect(store.getState().progress).toEqual(emptyProgress());
  });
});
