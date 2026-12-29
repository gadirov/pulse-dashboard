import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FakeEventSource } from '@/shared/testing/fake-event-source';
import { simulateSnapshot } from './simulate';
import { SILENCE_LIMIT_MS, subscribeToSnapshots } from './subscribe';

const snapshot = simulateSnapshot(new Date('2026-01-01T00:00:00.000Z'));

function subscribe() {
  const onSnapshot = vi.fn();
  const onInterrupted = vi.fn();
  const stop = subscribeToSnapshots({ onSnapshot, onInterrupted });
  return { onSnapshot, onInterrupted, stop };
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeEventSource.instances = [];
  vi.stubGlobal('EventSource', FakeEventSource);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('delivers snapshots from the stream', () => {
  const { onSnapshot } = subscribe();
  FakeEventSource.latest.send(JSON.stringify(snapshot));
  expect(onSnapshot).toHaveBeenCalledExactlyOnceWith(snapshot);
});

it('reports a dropped connection and leaves the first retry to the browser', () => {
  const { onInterrupted } = subscribe();
  FakeEventSource.latest.fail();
  expect(onInterrupted).toHaveBeenCalledOnce();
  expect(FakeEventSource.instances).toHaveLength(1);
});

it('keeps one connection while snapshots arrive', () => {
  const { onInterrupted } = subscribe();
  for (let i = 0; i < 3; i++) {
    vi.advanceTimersByTime(SILENCE_LIMIT_MS - 1);
    FakeEventSource.latest.send(JSON.stringify(snapshot));
  }
  expect(onInterrupted).not.toHaveBeenCalled();
  expect(FakeEventSource.instances).toHaveLength(1);
});

it('replaces a silent connection, and keeps trying', () => {
  const { onInterrupted } = subscribe();
  const first = FakeEventSource.latest;

  vi.advanceTimersByTime(SILENCE_LIMIT_MS);
  expect(onInterrupted).toHaveBeenCalledOnce();
  expect(first.closed).toBe(true);
  expect(FakeEventSource.instances).toHaveLength(2);

  vi.advanceTimersByTime(SILENCE_LIMIT_MS);
  expect(FakeEventSource.instances).toHaveLength(3);
});

it.each(['not json', '{"metrics":[]}'])('treats %s as silence', (data) => {
  const { onSnapshot, onInterrupted } = subscribe();
  vi.advanceTimersByTime(SILENCE_LIMIT_MS - 1);
  FakeEventSource.latest.send(data);
  vi.advanceTimersByTime(1);
  expect(onSnapshot).not.toHaveBeenCalled();
  expect(onInterrupted).toHaveBeenCalledOnce();
});

it('closes the connection and its timer when stopped', () => {
  const { stop } = subscribe();
  stop();
  expect(FakeEventSource.latest.closed).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
