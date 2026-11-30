import type { StorageLike } from '@/progress';

/** In-memory Storage, with switches to make it fail like a real browser can. */
export function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const flags = { failReads: false, failWrites: false };
  const storage: StorageLike = {
    getItem: (k) => { if (flags.failReads) throw new Error('SecurityError'); return data.get(k) ?? null; },
    setItem: (k, v) => { if (flags.failWrites) throw new Error('QuotaExceededError'); data.set(k, v); },
    removeItem: (k) => { if (flags.failWrites) throw new Error('SecurityError'); data.delete(k); },
  };
  return { storage, data, flags };
}

export const at = (iso: string) => new Date(iso);
export const ids = Array.from({ length: 30 }, (_, i) => i + 1);
