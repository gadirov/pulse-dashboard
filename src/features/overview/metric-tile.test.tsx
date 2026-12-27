import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { Metric } from '@/entities/metric/model';
import { MetricTile } from './metric-tile';

const latency: Metric = {
  id: 'latency',
  label: 'p95 latency',
  unit: 'ms',
  betterWhen: 'lower',
  value: 220,
  previous: 200,
};

it('states the trend in words, not by color alone', () => {
  render(<MetricTile metric={latency} />);
  expect(screen.getByText('220 ms')).toBeTruthy();
  expect(screen.getByText('+10%, worsened')).toBeTruthy();
});

it('handles a missing baseline', () => {
  render(<MetricTile metric={{ ...latency, previous: 0 }} />);
  expect(screen.getByText('No baseline')).toBeTruthy();
});
