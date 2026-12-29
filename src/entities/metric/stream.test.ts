// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TICK_MS } from './model';
import { simulateSnapshot } from './simulate';
import { createSnapshotStream } from './stream';

const tickStart = new Date('2026-01-01T00:00:00.000Z').getTime();
const snapshotAt = (time: number) => simulateSnapshot(new Date(time));

beforeEach(() => {
  vi.useFakeTimers({ now: tickStart + 2_000 });
});

afterEach(() => {
  vi.useRealTimers();
});

it('sends the current snapshot without waiting for a tick', async () => {
  const reader = createSnapshotStream().getReader();
  expect((await reader.read()).value).toEqual(snapshotAt(tickStart));
});

it('sends the next snapshot when the tick changes, not a full interval later', async () => {
  const reader = createSnapshotStream().getReader();
  await reader.read();

  const onNext = vi.fn();
  void reader.read().then(({ value }) => onNext(value));

  await vi.advanceTimersByTimeAsync(TICK_MS - 2_000 - 1);
  expect(onNext).not.toHaveBeenCalled();

  await vi.advanceTimersByTimeAsync(1);
  expect(onNext).toHaveBeenCalledWith(snapshotAt(tickStart + TICK_MS));
});

it('skips missed ticks for a slow reader', async () => {
  const reader = createSnapshotStream().getReader();
  await reader.read();

  await vi.advanceTimersByTimeAsync(TICK_MS * 3);
  expect((await reader.read()).value).toEqual(snapshotAt(tickStart + TICK_MS * 3));
});

it('leaves no timer behind when the reader disconnects', async () => {
  const reader = createSnapshotStream().getReader();
  await reader.read();
  void reader.read();
  await vi.advanceTimersByTimeAsync(0);
  expect(vi.getTimerCount()).toBe(1);

  await reader.cancel();
  expect(vi.getTimerCount()).toBe(0);
});
