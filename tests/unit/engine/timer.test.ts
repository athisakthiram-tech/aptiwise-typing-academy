import { describe, expect, it } from 'vitest';
import { CountdownTimer } from '@/engine';
import { fakeClock } from './helpers';

describe('CountdownTimer', () => {
  it('does not run until started', () => {
    const c = fakeClock();
    const t = new CountdownTimer(15_000, c.clock);
    c.advance(5_000);
    expect(t.elapsed()).toBe(0);
    expect(t.remaining()).toBe(15_000);
    expect(t.isExpired()).toBe(false);
  });

  it('measures elapsed time from the clock exactly', () => {
    const c = fakeClock();
    const t = new CountdownTimer(30_000, c.clock);
    t.start();
    c.advance(12_345);
    expect(t.elapsed()).toBe(12_345);
    expect(t.remaining()).toBe(17_655);
  });

  it('expires at the duration and never goes negative', () => {
    const c = fakeClock();
    const t = new CountdownTimer(15_000, c.clock);
    t.start();
    c.advance(14_999);
    expect(t.isExpired()).toBe(false);
    c.advance(1);
    expect(t.isExpired()).toBe(true);
    c.advance(60_000);
    expect(t.remaining()).toBe(0);
    expect(t.elapsed()).toBe(15_000);
  });

  it('start() twice keeps the first start time', () => {
    const c = fakeClock();
    const t = new CountdownTimer(30_000, c.clock);
    t.start();
    c.advance(1_000);
    t.start();
    expect(t.elapsed()).toBe(1_000);
  });

  it('does not count paused time', () => {
    const c = fakeClock();
    const t = new CountdownTimer(30_000, c.clock);
    t.start();
    c.advance(2_000);
    t.pause();
    c.advance(50_000);
    expect(t.elapsed()).toBe(2_000);
    t.resume();
    c.advance(1_000);
    expect(t.elapsed()).toBe(3_000);
  });

  it('freezes after stop()', () => {
    const c = fakeClock();
    const t = new CountdownTimer(30_000, c.clock);
    t.start();
    c.advance(4_000);
    t.stop();
    c.advance(10_000);
    expect(t.elapsed()).toBe(4_000);
  });

  it('ignores a clock that goes backwards', () => {
    let now = 5_000;
    const t = new CountdownTimer(30_000, () => now);
    t.start();
    now = 4_000;
    expect(t.elapsed()).toBe(0);
  });

  it('rejects a non-positive duration', () => {
    expect(() => new CountdownTimer(0)).toThrow(RangeError);
  });
});
