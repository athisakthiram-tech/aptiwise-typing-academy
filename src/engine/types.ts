/** Returns the current time in milliseconds from a monotonic source (performance.now in browsers). */
export type Clock = () => number;

/** Returns a number in [0, 1). Math.random in production, seeded in tests. */
export type RandomFn = () => number;

/** What the user asked the engine to do, after browser events are interpreted by keymap.ts. */
export type InputAction =
  | { type: 'char'; char: string }
  | { type: 'backspace' }
  | { type: 'backspace-word' };

export type SessionStatus = 'idle' | 'running' | 'finished';

/** Display state of one target character. */
export type CharState = 'pending' | 'correct' | 'incorrect';

export interface TestResult {
  /** Correct characters ÷ 5 ÷ minutes. */
  netWpm: number;
  /** All character keystrokes ÷ 5 ÷ minutes. */
  rawWpm: number;
  /** Correct keystrokes ÷ all character keystrokes × 100. */
  accuracy: number;
  /** 0–100 from per-second raw WPM variation, or null with under 2 seconds of data. */
  consistency: number | null;
  /** Characters that match the target at the end (after corrections). */
  correctChars: number;
  /** Every character keystroke typed, including ones later deleted. */
  totalKeystrokes: number;
  correctKeystrokes: number;
  incorrectKeystrokes: number;
  /** Measured typing time in ms (excludes time the tab was hidden). */
  elapsedMs: number;
  /** Raw WPM for each full second, used for consistency (and charts later). */
  wpmPerSecond: number[];
  /** Mistakes per expected character, e.g. { e: 3 } = three wrong keys where "e" was expected. */
  missedChars: Record<string, number>;
}

/** Immutable picture of a session for the UI to render. */
export interface SessionSnapshot {
  status: SessionStatus;
  target: string;
  /** Characters typed so far, one per target position. */
  typed: string;
  /** Index of the next character to type. */
  cursor: number;
  durationMs: number;
  remainingMs: number;
  paused: boolean;
  result: TestResult | null;
}
