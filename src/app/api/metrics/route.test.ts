// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { snapshotSchema, TICK_MS } from '@/entities/metric/model';
import { GET } from './route';

const tickStart = new Date('2026-01-01T00:00:00.000Z').getTime();

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it('returns a snapshot that matches the public contract', async () => {
  const body: unknown = await GET().json();
  expect(snapshotSchema.safeParse(body).success).toBe(true);
});

it.each([
  [0, 5],
  [1, 4],
  [2_000, 3],
  [TICK_MS - 1_000, 1],
  [TICK_MS - 999, 0],
  [TICK_MS - 1, 0],
  [TICK_MS, 5],
])('%i ms after a tick starts, can be cached for %i s', (elapsed, seconds) => {
  vi.setSystemTime(tickStart + elapsed);
  expect(GET().headers.get('Cache-Control')).toBe(`public, max-age=${seconds}`);
});
