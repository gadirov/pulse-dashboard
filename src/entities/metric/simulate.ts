import type { Metric, Snapshot } from './model';

type Definition = Omit<Metric, 'value' | 'previous'> & { base: number; variance: number };

const DEFINITIONS: Definition[] = [
  {
    id: 'activeUsers',
    label: 'Active users',
    unit: 'count',
    betterWhen: 'higher',
    base: 12_800,
    variance: 0.08,
  },
  {
    id: 'revenue',
    label: 'Revenue today',
    unit: 'usd',
    betterWhen: 'higher',
    base: 48_200,
    variance: 0.05,
  },
  {
    id: 'errorRate',
    label: 'Error rate',
    unit: 'percent',
    betterWhen: 'lower',
    base: 0.012,
    variance: 0.3,
  },
  {
    id: 'latency',
    label: 'p95 latency',
    unit: 'ms',
    betterWhen: 'lower',
    base: 184,
    variance: 0.15,
  },
];

export const TICK_MS = 5_000;

/** Mulberry32 step: a small seeded hash returning a number in [0, 1). */
function random(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
}

function sample({ base, variance }: Definition, index: number, tick: number): number {
  return base * (1 + (random(tick * DEFINITIONS.length + index) * 2 - 1) * variance);
}

/**
 * Simulated data source. It is a pure function of time, so every server instance
 * agrees on the numbers and tests need no mocking.
 */
export function simulateSnapshot(now: Date): Snapshot {
  const tick = Math.floor(now.getTime() / TICK_MS);
  return {
    generatedAt: new Date(tick * TICK_MS).toISOString(),
    metrics: DEFINITIONS.map((definition, index) => ({
      id: definition.id,
      label: definition.label,
      unit: definition.unit,
      betterWhen: definition.betterWhen,
      value: sample(definition, index, tick),
      previous: sample(definition, index, tick - 1),
    })),
  };
}
