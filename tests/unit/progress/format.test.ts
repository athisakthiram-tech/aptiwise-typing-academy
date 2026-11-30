import { describe, expect, it } from 'vitest';
import { formatWhen } from '@/progress';

const now = new Date('2026-12-10T12:00:00.000Z');
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

describe('formatWhen', () => {
  it('describes recent times in words', () => {
    expect(formatWhen(ago(10_000), now)).toBe('just now');
    expect(formatWhen(ago(5 * 60_000), now)).toBe('5 minutes ago');
    expect(formatWhen(ago(3 * 3_600_000), now)).toBe('3 hours ago');
    expect(formatWhen(ago(24 * 3_600_000), now)).toBe('yesterday');
    expect(formatWhen(ago(4 * 86_400_000), now)).toBe('4 days ago');
  });
  it('shows a date for anything older than a week', () => {
    expect(formatWhen('2026-11-02T09:00:00.000Z', now)).toBe('2 Nov 2026');
  });
});
