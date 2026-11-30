import { describe, expect, it } from 'vitest';
import { classifyKeydown, generateWords, seededRandom, TypingSession } from '@/engine';
import { fakeClock, makeSession } from './helpers';

describe('TypingSession: starting', () => {
  it('starts idle and the timer waits for the first keystroke', () => {
    const { session, advance } = makeSession('hello world', 15_000);
    advance(10_000);
    session.tick();
    const s = session.getSnapshot();
    expect(s.status).toBe('idle');
    expect(s.remainingMs).toBe(15_000);
  });

  it('starts on the first character, even a wrong one', () => {
    const { session } = makeSession('hello world');
    session.input({ type: 'char', char: 'x' });
    expect(session.getSnapshot().status).toBe('running');
  });

  it('Backspace before the first character does not start the test', () => {
    const { session } = makeSession('hello world');
    session.input({ type: 'backspace' });
    expect(session.getSnapshot().status).toBe('idle');
  });
});

describe('TypingSession: characters', () => {
  it('records correct characters and moves the cursor', () => {
    const { session, type } = makeSession('hello world');
    type('hel');
    const s = session.getSnapshot();
    expect(s.typed).toBe('hel');
    expect(s.cursor).toBe(3);
  });

  it('records incorrect characters and still moves on', () => {
    const { session, type } = makeSession('hello world');
    type('hxl');
    expect(session.getSnapshot().typed).toBe('hxl');
    expect(session.getSnapshot().cursor).toBe(3);
  });

  it('Backspace removes the last character', () => {
    const { session, type } = makeSession('hello world');
    type('hex');
    session.input({ type: 'backspace' });
    expect(session.getSnapshot().typed).toBe('he');
  });

  it('Backspace at the start does nothing', () => {
    const { session, type } = makeSession('hi there');
    type('h');
    session.input({ type: 'backspace' });
    session.input({ type: 'backspace' });
    expect(session.getSnapshot().typed).toBe('');
  });

  it('Ctrl+Backspace removes the current word, or the previous word plus space', () => {
    const { session, type } = makeSession('hello world again');
    type('hello wor');
    session.input({ type: 'backspace-word' });
    expect(session.getSnapshot().typed).toBe('hello ');
    session.input({ type: 'backspace-word' });
    expect(session.getSnapshot().typed).toBe('');
  });
});

describe('TypingSession: results', () => {
  it('computes exact metrics when time runs out', () => {
    const { session, type, advance } = makeSession('the cat sat on the mat', 15_000);
    type('the cat '); // 8 correct characters, 8 keystrokes
    advance(15_000);
    session.tick();
    const r = session.getSnapshot().result!;
    expect(session.getSnapshot().status).toBe('finished');
    expect(r.elapsedMs).toBe(15_000);
    expect(r.correctChars).toBe(8);
    expect(r.netWpm).toBeCloseTo(8 / 5 / 0.25, 10); // 6.4
    expect(r.rawWpm).toBeCloseTo(6.4, 10);
    expect(r.accuracy).toBe(100);
    expect(r.incorrectKeystrokes).toBe(0);
  });

  it('a corrected mistake still counts against accuracy but not net WPM', () => {
    const { session, type, advance } = makeSession('cat dog', 15_000);
    type('cx');
    session.input({ type: 'backspace' });
    type('at');
    advance(15_000);
    session.tick();
    const r = session.getSnapshot().result!;
    expect(r.correctChars).toBe(3); // "cat" is correct on screen
    expect(r.totalKeystrokes).toBe(4); // c, x, a, t
    expect(r.correctKeystrokes).toBe(3);
    expect(r.incorrectKeystrokes).toBe(1);
    expect(r.accuracy).toBe(75);
    expect(r.netWpm).toBeCloseTo(3 / 5 / 0.25, 10);
    expect(r.rawWpm).toBeCloseTo(4 / 5 / 0.25, 10);
  });

  it('uncorrected mistakes lower both net WPM and accuracy', () => {
    const { session, type, advance } = makeSession('abcd efgh', 15_000);
    type('abxd');
    advance(15_000);
    session.tick();
    const r = session.getSnapshot().result!;
    expect(r.correctChars).toBe(3);
    expect(r.accuracy).toBe(75);
  });

  it('measures consistency from per-second keystrokes', () => {
    const words = generateWords({ source: ['aa', 'bb', 'cc', 'dd'], count: 200, random: seededRandom(1) });
    const { session, type, advance } = makeSession(words.join(' '), 15_000);
    const text = words.join(' ');
    let i = 0;
    for (let s = 0; s < 15; s++) {
      type(text.slice(i, i + 5)); // exactly 5 chars every second → 60 WPM each second
      i += 5;
      advance(1_000);
    }
    session.tick();
    const r = session.getSnapshot().result!;
    expect(r.wpmPerSecond).toHaveLength(15);
    r.wpmPerSecond.forEach((w) => expect(w).toBe(60));
    expect(r.consistency).toBe(100);
  });

  it('reports null consistency with under 2 seconds of data', () => {
    const { session, type, advance } = makeSession('ab cd', 1_500, {});
    type('ab');
    advance(1_500);
    session.tick();
    expect(session.getSnapshot().result!.consistency).toBeNull();
  });
});

describe('TypingSession: finishing', () => {
  it('finishes exactly once', () => {
    const { session, type, advance } = makeSession('hello world', 15_000);
    let finishes = 0;
    session.subscribe(() => { if (session.getSnapshot().status === 'finished') finishes++; });
    type('he');
    advance(20_000);
    session.tick();
    session.tick();
    type('llo');
    session.tick();
    expect(finishes).toBe(1);
  });

  it('ignores input after finishing', () => {
    const { session, type, advance } = makeSession('hello world', 15_000);
    type('he');
    advance(15_000);
    session.tick();
    type('llo');
    expect(session.getSnapshot().typed).toBe('he');
  });

  it('a key pressed after time ran out (before a tick) finishes instead of counting', () => {
    const { session, type, advance } = makeSession('hello world', 15_000);
    type('he');
    advance(16_000);
    type('l');
    const s = session.getSnapshot();
    expect(s.status).toBe('finished');
    expect(s.result!.totalKeystrokes).toBe(2);
    expect(s.result!.elapsedMs).toBe(15_000);
  });

  it('remaining time never goes negative', () => {
    const { session, type, advance } = makeSession('hello', 15_000, { moreWords: () => ['more'] });
    type('h');
    advance(999_999);
    session.tick();
    expect(session.getSnapshot().remainingMs).toBe(0);
  });

  it('fixed texts (no moreWords) finish when the last character is typed', () => {
    const { session, type, advance } = makeSession('ab cd', 60_000);
    type('ab c');
    advance(6_000);
    type('d');
    const r = session.getSnapshot().result!;
    expect(session.getSnapshot().status).toBe('finished');
    expect(r.elapsedMs).toBe(6_000);
    expect(r.netWpm).toBeCloseTo(5 / 5 / 0.1, 10); // 10 WPM
  });

  it('an empty test never finishes on its own and has no result', () => {
    const { session, advance } = makeSession('hello world', 15_000);
    advance(60_000);
    session.tick();
    expect(session.getSnapshot().status).toBe('idle');
    expect(session.getSnapshot().result).toBeNull();
  });
});

describe('TypingSession: long tests get more words', () => {
  it('extends the text before the typist reaches the end', () => {
    const c = fakeClock();
    const session = new TypingSession({
      words: ['aa', 'bb'],
      durationMs: 120_000,
      clock: c.clock,
      moreWords: (prev) => generateWords({ source: ['aa', 'bb', 'cc', 'dd'], count: 50, random: seededRandom(prev.length), previous: prev }),
    });
    for (let i = 0; i < 600; i++) {
      const s = session.getSnapshot();
      session.input({ type: 'char', char: s.target[s.cursor]! });
    }
    const s = session.getSnapshot();
    expect(s.typed.length).toBe(600);
    expect(s.target.length).toBeGreaterThan(600);
    expect(s.status).toBe('running');
  });
});

describe('TypingSession: held keys', () => {
  it('repeated keydown events are blocked before they reach the session', () => {
    const { session, type } = makeSession('aaaa bbbb');
    const events = [
      { key: 'a', repeat: false }, { key: 'a', repeat: true }, { key: 'a', repeat: true },
    ];
    for (const e of events) {
      if (classifyKeydown({ ...e, ctrlKey: false, metaKey: false, altKey: false }) === 'pass') type(e.key);
    }
    expect(session.getSnapshot().typed).toBe('a');
  });
});

describe('TypingSession: tab visibility', () => {
  it('pauses while hidden and does not count hidden time', () => {
    const { session, type, advance } = makeSession('hello world', 15_000);
    type('h');
    advance(5_000);
    session.setHidden(true);
    expect(session.getSnapshot().paused).toBe(true);
    advance(60_000);
    session.tick();
    expect(session.getSnapshot().status).toBe('running');
    session.setHidden(false);
    expect(session.getSnapshot().remainingMs).toBe(10_000);
    advance(10_000);
    session.tick();
    expect(session.getSnapshot().result!.elapsedMs).toBe(15_000);
  });

  it('ignores typing while paused', () => {
    const { session, type } = makeSession('hello world');
    type('h');
    session.setHidden(true);
    type('e');
    expect(session.getSnapshot().typed).toBe('h');
  });

  it('hiding an idle test does nothing', () => {
    const { session } = makeSession('hello');
    session.setHidden(true);
    expect(session.getSnapshot().paused).toBe(false);
  });
});

describe('TypingSession: restart', () => {
  it('a new session is independent of the old one', () => {
    const c = fakeClock();
    const old = new TypingSession({ words: ['old', 'text'], durationMs: 15_000, clock: c.clock });
    old.input({ type: 'char', char: 'o' });
    c.advance(10_000);

    const fresh = new TypingSession({ words: ['new', 'text'], durationMs: 15_000, clock: c.clock });
    c.advance(10_000);
    old.tick(); // the old test finishes...
    fresh.tick();
    expect(old.getSnapshot().status).toBe('finished');
    expect(fresh.getSnapshot().status).toBe('idle'); // ...the new one is untouched
    expect(fresh.getSnapshot().remainingMs).toBe(15_000);
  });

  it('unsubscribed listeners are not called', () => {
    const { session, type } = makeSession('hello');
    let calls = 0;
    const off = session.subscribe(() => calls++);
    type('h');
    off();
    type('e');
    expect(calls).toBe(1);
  });
});

describe('TypingSession: snapshots', () => {
  it('returns the same object until something changes (safe for React)', () => {
    const { session, type } = makeSession('hello');
    const a = session.getSnapshot();
    expect(session.getSnapshot()).toBe(a);
    type('h');
    expect(session.getSnapshot()).not.toBe(a);
  });
});

describe('TypingSession: mistakes per key', () => {
  it('counts each wrong keystroke against the character that was expected', () => {
    const { session, type, advance } = makeSession('feel free', 15_000);
    type('fx'); // expected e, typed x
    session.input({ type: 'backspace' });
    type('ez'); // expected e, typed z
    session.input({ type: 'backspace' });
    type('el ');
    advance(15_000);
    session.tick();
    expect(session.getSnapshot().result!.missedChars).toEqual({ e: 2 });
  });
});
