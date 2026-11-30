import { TypingSession, type SessionOptions } from '@/engine';

/** A clock the test controls: advance(ms) moves time forward. */
export function fakeClock(start = 1000) {
  let now = start;
  return { clock: () => now, advance: (ms: number) => { now += ms; } };
}

export function makeSession(text: string, durationMs = 30_000, extra: Partial<SessionOptions> = {}) {
  const c = fakeClock();
  const session = new TypingSession({ words: text.split(' '), durationMs, clock: c.clock, ...extra });
  const type = (s: string) => Array.from(s).forEach((char) => session.input({ type: 'char', char }));
  return { session, type, ...c };
}
