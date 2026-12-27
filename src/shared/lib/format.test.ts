import { describe, expect, it } from 'vitest';
import { formatChange, formatMetric, relativeChange } from './format';

describe('formatMetric', () => {
  it.each([
    [12_840, 'count', '12.8K'],
    [0.0123, 'percent', '1.23%'],
    [184.6, 'ms', '185 ms'],
    [48_210, 'usd', '$48,210'],
  ] as const)('formats %s as %s', (value, unit, expected) => {
    expect(formatMetric(value, unit)).toBe(expected);
  });
});

describe('relativeChange', () => {
  it('returns a fraction of the previous value', () => {
    expect(relativeChange(110, 100)).toBeCloseTo(0.1);
  });

  it('returns null instead of Infinity when there is no baseline', () => {
    expect(relativeChange(10, 0)).toBeNull();
  });
});

describe('formatChange', () => {
  it('shows a sign for non-zero changes only', () => {
    expect(formatChange(0.052)).toBe('+5.2%');
    expect(formatChange(0)).toBe('0%');
  });
});
