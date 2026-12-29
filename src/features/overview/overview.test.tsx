import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Snapshot } from '@/entities/metric/model';
import { FakeEventSource } from '@/shared/testing/fake-event-source';
import { Overview } from './overview';

const latencySnapshot = (value: number): Snapshot => ({
  generatedAt: '2026-01-01T00:00:00.000Z',
  metrics: [
    {
      id: 'latency',
      label: 'p95 latency',
      unit: 'ms',
      betterWhen: 'lower',
      value,
      previous: 200,
    },
  ],
});

const receive = (value: number) =>
  act(() => FakeEventSource.latest.send(JSON.stringify(latencySnapshot(value))));

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal('EventSource', FakeEventSource);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('replaces the server-rendered numbers with live ones', () => {
  render(<Overview initialSnapshot={latencySnapshot(210)} />);
  expect(screen.getByText('210 ms')).toBeTruthy();

  receive(220);
  expect(screen.getByText('220 ms')).toBeTruthy();
  expect(screen.queryByText('210 ms')).toBeNull();
});

it('keeps the last numbers with a notice while disconnected, then recovers', () => {
  render(<Overview initialSnapshot={latencySnapshot(210)} />);
  receive(220);
  expect(screen.getByRole('status').textContent).toBe('');

  act(() => FakeEventSource.latest.fail());
  expect(screen.getByText('220 ms')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('Data is stale, reconnecting…');

  receive(230);
  expect(screen.getByText('230 ms')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('');
});
