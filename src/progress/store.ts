import { parseStoredProgress, type LoadStatus } from './migrate';
import { BACKUP_KEY, STORAGE_KEY, emptyProgress, type Progress } from './schema';

/** The parts of the Web Storage API the store uses (localStorage in browsers, a fake in tests). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

type Listener = () => void;

export interface StoreState {
  progress: Progress;
  /** False when changes can't be saved (no storage, blocked, full, or newer data present). */
  persistent: boolean;
  loadStatus: LoadStatus;
}

/**
 * Holds learning progress and saves every change straight away.
 * Never throws: if storage is missing, blocked or full, progress lives in
 * memory for this visit and `persistent` becomes false.
 */
export class ProgressStore {
  private state: StoreState;
  private listeners = new Set<Listener>();

  constructor(private readonly storage: StorageLike | null) {
    this.state = this.load();
  }

  getState = (): StoreState => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Applies a pure update and saves it. Returns the new progress. */
  update(fn: (p: Progress) => Progress): Progress {
    const progress = fn(this.state.progress);
    const persistent = this.state.loadStatus !== 'future' && this.save(progress);
    this.set({ ...this.state, progress, persistent });
    return progress;
  }

  /** Deletes all saved progress on this device, including any backup copy. */
  reset(): void {
    let persistent = false;
    if (this.storage) {
      try {
        this.storage.removeItem(STORAGE_KEY);
        this.storage.removeItem(BACKUP_KEY);
        persistent = true;
      } catch {
        persistent = false;
      }
    }
    this.set({ progress: emptyProgress(), persistent, loadStatus: 'empty' });
  }

  /** Re-reads storage, e.g. after another tab changed it. */
  reload(): void {
    this.set(this.load());
  }

  private load(): StoreState {
    if (!this.storage) return { progress: emptyProgress(), persistent: false, loadStatus: 'empty' };
    let raw: string | null;
    try {
      raw = this.storage.getItem(STORAGE_KEY);
    } catch {
      return { progress: emptyProgress(), persistent: false, loadStatus: 'empty' };
    }
    const { progress, status } = parseStoredProgress(raw);
    if (status === 'corrupt' && raw !== null) {
      // Keep a copy of what was there, then start fresh.
      try {
        this.storage.setItem(BACKUP_KEY, raw);
        this.storage.removeItem(STORAGE_KEY);
      } catch {
        /* storage refused; still continue with empty progress */
      }
    }
    if (status === 'migrated') this.save(progress);
    // Data from a newer version is left untouched and never overwritten.
    return { progress, persistent: status !== 'future', loadStatus: status };
  }

  private save(progress: Progress): boolean {
    if (!this.storage) return false;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch {
      return false; // quota exceeded, private mode, blocked...
    }
  }

  private set(state: StoreState): void {
    this.state = state;
    this.listeners.forEach((l) => l());
  }
}

/** localStorage if the browser allows it, otherwise null. Accessing it can itself throw. */
export function browserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const probe = '__aptiwise_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}
