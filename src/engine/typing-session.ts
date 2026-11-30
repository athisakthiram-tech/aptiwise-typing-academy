import { CountdownTimer, defaultClock } from './timer';
import { accuracy, consistency, countCorrectChars, netWpm, rawWpm, wpmPerSecond } from './metrics';
import type { Clock, InputAction, SessionSnapshot, SessionStatus, TestResult } from './types';

export interface SessionOptions {
  /** Starting words. */
  words: readonly string[];
  durationMs: number;
  clock?: Clock;
  /**
   * Supplies more words when the typist gets close to the end of the text.
   * Omit it for fixed texts (lessons): the session then finishes when the
   * last character is typed.
   */
  moreWords?: (previous: readonly string[]) => readonly string[];
}

/** Ask for more words when fewer than this many characters are left. */
const EXTEND_THRESHOLD_CHARS = 120;

type Listener = () => void;

/**
 * One typing test, from first keystroke to result.
 *
 *   idle ──first char──▶ running ──time up / text done──▶ finished
 *
 * The session never schedules timers itself. The UI calls tick() regularly;
 * a restarted test is a new TypingSession, so an old one can't affect it.
 */
export class TypingSession {
  private readonly timer: CountdownTimer;
  private readonly moreWords: SessionOptions['moreWords'];
  private words: string[];
  private target: string;
  private typed = '';
  private status: SessionStatus = 'idle';
  private totalKeystrokes = 0;
  private correctKeystrokes = 0;
  /** keystrokes[i] = character keystrokes typed during second i of active time. */
  private keystrokesPerSecond: number[] = [];
  private missedChars: Record<string, number> = {};
  private result: TestResult | null = null;
  private lastShownSecond = -1;
  private listeners = new Set<Listener>();
  private snapshot: SessionSnapshot;

  constructor({ words, durationMs, clock = defaultClock, moreWords }: SessionOptions) {
    this.timer = new CountdownTimer(durationMs, clock);
    this.moreWords = moreWords;
    this.words = [...words];
    this.target = this.words.join(' ');
    this.snapshot = this.buildSnapshot();
  }

  // ── public API ────────────────────────────────────────────────

  input(action: InputAction): void {
    if (this.status === 'finished') return;
    // Time may have run out between the last tick and this key: finish, don't count it.
    if (this.status === 'running' && this.timer.isExpired()) {
      this.finish();
      return;
    }
    if (this.timer.paused) return;

    if (action.type === 'char') this.typeChar(action.char);
    else if (action.type === 'backspace') this.typed = this.typed.slice(0, -1);
    else this.typed = this.typed.replace(/(\S+\s*|\s+)$/, '');

    // typeChar() may have finished a fixed-length text, which already emitted.
    if ((this.status as SessionStatus) !== 'finished') this.emit();
  }

  /** Call regularly (e.g. every 100 ms). Finishes the test when time is up. */
  tick(): void {
    if (this.status !== 'running' || this.timer.paused) return;
    if (this.timer.isExpired()) {
      this.finish();
      return;
    }
    // Only re-render when the visible countdown second changes.
    const second = Math.ceil(this.timer.remaining() / 1000);
    if (second !== this.lastShownSecond) this.emit();
  }

  /** Pause while the tab is hidden; hidden time is not counted. */
  setHidden(hidden: boolean): void {
    if (this.status !== 'running') return;
    if (hidden) this.timer.pause();
    else this.timer.resume();
    this.emit();
  }

  getSnapshot = (): SessionSnapshot => this.snapshot;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  // ── internals ─────────────────────────────────────────────────

  private typeChar(char: string): void {
    if (this.typed.length >= this.target.length) return;
    if (this.status === 'idle') {
      this.timer.start();
      this.status = 'running';
    }

    const second = Math.floor(this.timer.elapsed() / 1000);
    this.keystrokesPerSecond[second] = (this.keystrokesPerSecond[second] ?? 0) + 1;
    this.totalKeystrokes++;
    const expected = this.target[this.typed.length] as string;
    if (char === expected) this.correctKeystrokes++;
    else this.missedChars[expected] = (this.missedChars[expected] ?? 0) + 1;
    this.typed += char;

    if (this.moreWords) {
      if (this.target.length - this.typed.length < EXTEND_THRESHOLD_CHARS) {
        const extra = this.moreWords(this.words);
        if (extra.length) {
          this.words.push(...extra);
          this.target += ' ' + extra.join(' ');
        }
      }
    } else if (this.typed.length === this.target.length) {
      this.finish();
    }
  }

  private finish(): void {
    if (this.status === 'finished') return;
    this.timer.stop();
    this.status = 'finished';
    const elapsedMs = this.timer.elapsed();
    const correctChars = countCorrectChars(this.target, this.typed);
    const perSecond = wpmPerSecond(this.keystrokesPerSecond, elapsedMs);
    this.result = {
      netWpm: netWpm(correctChars, elapsedMs),
      rawWpm: rawWpm(this.totalKeystrokes, elapsedMs),
      accuracy: accuracy(this.correctKeystrokes, this.totalKeystrokes),
      consistency: consistency(perSecond),
      correctChars,
      totalKeystrokes: this.totalKeystrokes,
      correctKeystrokes: this.correctKeystrokes,
      incorrectKeystrokes: this.totalKeystrokes - this.correctKeystrokes,
      elapsedMs,
      wpmPerSecond: perSecond,
      missedChars: { ...this.missedChars },
    };
    this.emit();
  }

  private buildSnapshot(): SessionSnapshot {
    const remainingMs = this.timer.remaining();
    this.lastShownSecond = Math.ceil(remainingMs / 1000);
    return {
      status: this.status,
      target: this.target,
      typed: this.typed,
      cursor: this.typed.length,
      durationMs: this.timer.durationMs,
      remainingMs,
      paused: this.timer.paused,
      result: this.result,
    };
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot();
    this.listeners.forEach((l) => l());
  }
}
