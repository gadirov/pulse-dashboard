import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FakeEventSource } from '@/shared/testing/fake-event-source';
import { simulateSnapshot } from './simulate';
import {
  SILENCE_LIMIT_MS,
  SILENT_CONNECTIONS_LIMIT,
  subscribeToSnapshots,
} from './subscribe';

const snapshot = simulateSnapshot(new Date('2026-01-01T00:00:00.000Z'));

function subscribe() {
  const onSnapshot = vi.fn();
  const onStatus = vi.fn();
  const stop = subscribeToSnapshots({ onSnapshot, onStatus });
  return { onSnapshot, onStatus, stop };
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
  const { onSnapshot, onStatus } = subscribe();
  FakeEventSource.latest.send(JSON.stringify(snapshot));
  expect(onSnapshot).toHaveBeenCalledExactlyOnceWith(snapshot);
  expect(onStatus).toHaveBeenCalledExactlyOnceWith('live');
});

it('reports a dropped connection and leaves the first retry to the browser', () => {
  const { onStatus } = subscribe();
  FakeEventSource.latest.fail();
  expect(onStatus).toHaveBeenCalledExactlyOnceWith('reconnecting');
  expect(FakeEventSource.instances).toHaveLength(1);
});

it('keeps one connection while snapshots arrive', () => {
  const { onStatus } = subscribe();
  for (let i = 0; i < 3; i++) {
    vi.advanceTimersByTime(SILENCE_LIMIT_MS - 1);
    FakeEventSource.latest.send(JSON.stringify(snapshot));
  }
  expect(onStatus).not.toHaveBeenCalledWith('reconnecting');
  expect(FakeEventSource.instances).toHaveLength(1);
});

it('replaces a silent connection, and keeps trying', () => {
  const { onStatus } = subscribe();
  const first = FakeEventSource.latest;

  vi.advanceTimersByTime(SILENCE_LIMIT_MS);
  expect(onStatus).toHaveBeenCalledExactlyOnceWith('reconnecting');
  expect(first.closed).toBe(true);
  expect(FakeEventSource.instances).toHaveLength(2);

  vi.advanceTimersByTime(SILENCE_LIMIT_MS);
  expect(FakeEventSource.instances).toHaveLength(3);
});

it('reports a long outage, keeps retrying, and starts over after a snapshot', () => {
  const { onStatus } = subscribe();

  vi.advanceTimersByTime(SILENCE_LIMIT_MS * SILENT_CONNECTIONS_LIMIT - 1);
  expect(onStatus).toHaveBeenLastCalledWith('reconnecting');
  vi.advanceTimersByTime(1);
  expect(onStatus).toHaveBeenLastCalledWith('unavailable');

  FakeEventSource.latest.fail();
  expect(onStatus).toHaveBeenLastCalledWith('unavailable');
  expect(FakeEventSource.instances).toHaveLength(SILENT_CONNECTIONS_LIMIT + 1);

  FakeEventSource.latest.send(JSON.stringify(snapshot));
  expect(onStatus).toHaveBeenLastCalledWith('live');
  FakeEventSource.latest.fail();
  expect(onStatus).toHaveBeenLastCalledWith('reconnecting');
});

it.each(['not json', '{"metrics":[]}'])('treats %s as silence', (data) => {
  const { onSnapshot, onStatus } = subscribe();
  vi.advanceTimersByTime(SILENCE_LIMIT_MS - 1);
  FakeEventSource.latest.send(data);
  vi.advanceTimersByTime(1);
  expect(onSnapshot).not.toHaveBeenCalled();
  expect(onStatus).toHaveBeenCalledExactlyOnceWith('reconnecting');
});

it('closes the connection and its timer when stopped', () => {
  const { stop } = subscribe();
  stop();
  expect(FakeEventSource.latest.closed).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
