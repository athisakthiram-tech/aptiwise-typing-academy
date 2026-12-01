import { useEffect } from 'preact/hooks';
import { useSyncExternalStore } from 'preact/compat';
import type { SessionSnapshot, TypingSession } from '@/engine';

/** How often the UI asks the engine whether time is up. */
const TICK_MS = 100;

/**
 * Connects one TypingSession to React: re-renders on engine changes, calls
 * tick() regularly and pauses the session while the tab is hidden.
 * When the session object changes, the old interval and listener are removed,
 * so a previous session can never affect the new one.
 */
export function useEngineSession(session: TypingSession): SessionSnapshot {
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);

  useEffect(() => {
    const id = window.setInterval(() => session.tick(), TICK_MS);
    const onVisibility = () => session.setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [session]);

  return snapshot;
}
