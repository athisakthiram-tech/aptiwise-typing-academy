import { CURRENT_VERSION, emptyProgress, validateProgress, type Progress } from './schema';

export type LoadStatus =
  /** Nothing saved yet. */
  | 'empty'
  /** Current version, valid. */
  | 'ok'
  /** An older version was upgraded. */
  | 'migrated'
  /** Unreadable or invalid; the caller should back it up and start fresh. */
  | 'corrupt'
  /** Written by a newer version of the site; must not be overwritten. */
  | 'future';

export interface LoadResult {
  progress: Progress;
  status: LoadStatus;
}

/**
 * Upgrades from older versions, keyed by the version they upgrade FROM.
 * Each step returns data for the next version. Version 1 is the first
 * release, so the table is empty today; add `1: (v1) => v2` when the shape
 * changes and bump CURRENT_VERSION.
 */
export const migrations: Record<number, (data: Record<string, unknown>) => Record<string, unknown>> = {};

/** Turns a raw stored string into usable progress. Never throws. */
export function parseStoredProgress(
  raw: string | null,
  steps: typeof migrations = migrations,
  currentVersion: number = CURRENT_VERSION,
): LoadResult {
  if (raw === null || raw === '') return { progress: emptyProgress(), status: 'empty' };

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { progress: emptyProgress(), status: 'corrupt' };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { progress: emptyProgress(), status: 'corrupt' };

  let record = data as Record<string, unknown>;
  const version = record.version;
  if (!Number.isInteger(version) || (version as number) < 1) return { progress: emptyProgress(), status: 'corrupt' };
  if ((version as number) > currentVersion) return { progress: emptyProgress(), status: 'future' };

  let migrated = false;
  for (let v = version as number; v < currentVersion; v++) {
    const step = steps[v];
    if (!step) return { progress: emptyProgress(), status: 'corrupt' };
    try {
      record = step(record);
    } catch {
      return { progress: emptyProgress(), status: 'corrupt' };
    }
    migrated = true;
  }

  const progress = validateProgress(record);
  if (!progress) return { progress: emptyProgress(), status: 'corrupt' };
  return { progress, status: migrated ? 'migrated' : 'ok' };
}
