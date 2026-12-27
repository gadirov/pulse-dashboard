import { describe, expect, it } from 'vitest';
import { getTrend, snapshotSchema } from './model';
import { simulateSnapshot, TICK_MS } from './simulate';

const now = new Date('2026-01-01T00:00:00.000Z');

describe('getTrend', () => {
  it.each([
    [2, 1, 'higher', 'improved'],
    [2, 1, 'lower', 'worsened'],
    [1, 2, 'lower', 'improved'],
    [1, 1, 'higher', 'unchanged'],
  ] as const)('%s from %s, better when %s: %s', (value, previous, betterWhen, trend) => {
    expect(getTrend({ value, previous, betterWhen })).toBe(trend);
  });
});

describe('simulateSnapshot', () => {
  it('matches the public contract', () => {
    expect(snapshotSchema.safeParse(simulateSnapshot(now)).success).toBe(true);
  });

  it('is stable within a tick', () => {
    const later = new Date(now.getTime() + TICK_MS - 1);
    expect(simulateSnapshot(later)).toEqual(simulateSnapshot(now));
  });

  it('carries each value over as the next baseline', () => {
    const current = simulateSnapshot(now);
    const next = simulateSnapshot(new Date(now.getTime() + TICK_MS));
    expect(next.metrics.map((m) => m.previous)).toEqual(
      current.metrics.map((m) => m.value),
    );
  });
});
