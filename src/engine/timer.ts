import type { Clock } from './types';

export const defaultClock: Clock = () => performance.now();

/**
 * Countdown timer driven by an injected monotonic clock.
 * It holds no setInterval of its own: callers ask it for the time when they
 * need it, so a discarded timer can never fire into a newer test.
 *
 * Paused time (for example while the browser tab is hidden) is not counted.
 */
export class CountdownTimer {
  private startedAt: number | null = null;
  private pausedAt: number | null = null;
  private pausedTotal = 0;
  private stoppedElapsed: number | null = null;

  constructor(
    readonly durationMs: number,
    private readonly clock: Clock = defaultClock,
  ) {
    if (!(durationMs > 0)) throw new RangeError('durationMs must be positive');
  }

  get started(): boolean {
    return this.startedAt !== null;
  }

  get paused(): boolean {
    return this.pausedAt !== null;
  }

  get stopped(): boolean {
    return this.stoppedElapsed !== null;
  }

  start(): void {
    if (this.startedAt === null) this.startedAt = this.clock();
  }

  pause(): void {
    if (this.startedAt !== null && this.pausedAt === null && !this.stopped) this.pausedAt = this.clock();
  }

  resume(): void {
    if (this.pausedAt !== null) {
      this.pausedTotal += this.clock() - this.pausedAt;
      this.pausedAt = null;
    }
  }

  /** Freezes the elapsed time; later calls to elapsed() keep returning it. */
  stop(): void {
    if (!this.stopped) this.stoppedElapsed = this.elapsed();
  }

  /** Active time in ms, between 0 and durationMs. */
  elapsed(): number {
    if (this.stoppedElapsed !== null) return this.stoppedElapsed;
    if (this.startedAt === null) return 0;
    const now = this.pausedAt ?? this.clock();
    const active = now - this.startedAt - this.pausedTotal;
    return Math.min(Math.max(active, 0), this.durationMs);
  }

  /** Time left in ms; never negative. */
  remaining(): number {
    return Math.max(this.durationMs - this.elapsed(), 0);
  }

  isExpired(): boolean {
    return this.started && this.remaining() === 0;
  }
}
