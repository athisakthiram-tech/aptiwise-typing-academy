import { useSyncExternalStore } from 'preact/compat';
import { ProgressStore, STORAGE_KEY, browserStorage, type StoreState } from '@/progress';

let store: ProgressStore | null = null;

/** One store per page, created on first use in the browser. */
export function getProgressStore(): ProgressStore {
  if (!store) {
    store = new ProgressStore(browserStorage());
    // Keep tabs in sync: another tab saved or cleared progress.
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY || e.key === null) store?.reload();
    });
  }
  return store;
}

const subscribe = (listener: () => void) => getProgressStore().subscribe(listener);
const getSnapshot = () => getProgressStore().getState();
const getServerSnapshot = () => null;

/**
 * Saved progress for React components. Returns null on the server and during
 * hydration (the static HTML can't know what's saved on this device), then the
 * real state right after.
 */
export function useProgress(): StoreState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
