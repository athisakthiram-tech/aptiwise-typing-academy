import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { generateWords, seededRandom, TypingSession, type InputAction } from '@/engine';
import { englishWords } from '@/content/words/english';
import type { LanguageId, TestDuration } from '@/config/site';
import { useEngineSession } from './useEngineSession';
import { getProgressStore } from '@/components/progress/useProgress';
import { recordTestResult } from '@/progress';

const wordLists: Record<LanguageId, readonly string[]> = { english: englishWords };
const FIRST_BATCH = 80;
const NEXT_BATCH = 50;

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

/** State for the timed typing test: current session, settings and restart. */
export function useTypingTest(initialDuration: TestDuration) {
  const [duration, setDuration] = useState<TestDuration>(initialDuration);
  const [language, setLanguage] = useState<LanguageId>('english');
  // Fixed seed for the server render so the HTML matches; a random one after mount.
  const [session, setSession] = useState(() => createSession(initialDuration, 'english', 1));
  const snapshot = useEngineSession(session);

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

  // Swap the server-rendered words for random ones right after the first
  // render, but only if the visitor hasn't already changed the test (e.g.
  // clicked a duration), so this can never overwrite their choice.
  const initialSession = useRef(session);
  useLayoutEffect(() => {
    setSession((current) =>
      current === initialSession.current && current.getSnapshot().status === 'idle'
        ? createSession(initialDuration, 'english', randomSeed())
        : current,
    );
  }, [initialDuration]);

  // Save each finished test exactly once.
  const recordedFor = useRef<TypingSession | null>(null);
  useEffect(() => {
    const r = snapshot.result;
    if (snapshot.status !== 'finished' || !r || recordedFor.current === session) return;
    recordedFor.current = session;
    getProgressStore().update((p) => recordTestResult(p, { duration: snapshot.durationMs / 1000, wpm: r.netWpm, accuracy: r.accuracy }, new Date()));
  }, [snapshot, session]);

  const input = useCallback((action: InputAction) => session.input(action), [session]);

  return { snapshot, duration, language, restart, input };
}
