import { describe, expect, it } from 'vitest';
import {
  formatChange,
  formatDateTime,
  formatMetric,
  formatUtcDateTime,
  relativeChange,
} from './format';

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

describe('formatDateTime', () => {
  it("shows the date and time in the viewer's time zone", () => {
    const localAfternoon = new Date(2026, 0, 1, 13, 5).toISOString();
    expect(formatDateTime(localAfternoon)).toMatch(/^Jan 1, 2026, 1:05\sPM$/);
  });
});

describe('formatUtcDateTime', () => {
  it('does not depend on the time zone of the viewer', () => {
    expect(formatUtcDateTime('2026-12-30T23:59:41.250Z')).toBe('2026-12-30 23:59:41');
  });
});
