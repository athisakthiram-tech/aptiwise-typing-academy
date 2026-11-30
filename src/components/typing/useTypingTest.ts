import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { generateWords, seededRandom, TypingSession, type InputAction } from '@/engine';
import { englishWords } from '@/content/words/english';
import type { LanguageId, TestDuration } from '@/config/site';

const wordLists: Record<LanguageId, readonly string[]> = { english: englishWords };
const FIRST_BATCH = 80;
const NEXT_BATCH = 50;
/** How often the UI asks the engine whether time is up. */
const TICK_MS = 100;

function createSession(duration: TestDuration, language: LanguageId, seed: number): TypingSession {
  const source = wordLists[language];
  const random = seededRandom(seed);
  return new TypingSession({
    words: generateWords({ source, count: FIRST_BATCH, random }),
    durationMs: duration * 1000,
    moreWords: (previous) => generateWords({ source, count: NEXT_BATCH, random, previous }),
  });
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * React glue for the typing engine. Holds the current session, re-renders on
 * engine changes, drives tick() and the tab-visibility pause.
 * Restarting creates a brand-new session; the effect cleanup stops the old
 * session's interval, so an old timer can never touch the new test.
 */
export function useTypingTest(initialDuration: TestDuration) {
  const [duration, setDuration] = useState<TestDuration>(initialDuration);
  const [language, setLanguage] = useState<LanguageId>('english');
  // Fixed seed for the server render so the HTML matches; a random one after mount.
  const [session, setSession] = useState(() => createSession(initialDuration, 'english', 1));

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

  const restart = useCallback(
    (next: { duration?: TestDuration; language?: LanguageId } = {}) => {
      const d = next.duration ?? duration;
      const l = next.language ?? language;
      setDuration(d);
      setLanguage(l);
      setSession(createSession(d, l, randomSeed()));
    },
    [duration, language],
  );

  // New random words once we're in the browser.
  useEffect(() => {
    setSession(createSession(initialDuration, 'english', randomSeed()));
  }, [initialDuration]);

  const input = useCallback((action: InputAction) => session.input(action), [session]);

  return { snapshot, duration, language, restart, input };
}
