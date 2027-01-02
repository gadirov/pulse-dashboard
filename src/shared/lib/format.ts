export type MetricUnit = 'count' | 'percent' | 'ms' | 'usd';

const LOCALE = 'en-US';

const formatters: Record<MetricUnit, (value: number) => string> = {
  count: (value) =>
    new Intl.NumberFormat(LOCALE, {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value),
  percent: (value) =>
    new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 2 }).format(
      value,
    ),
  ms: (value) => `${Math.round(value)} ms`,
  usd: (value) =>
    new Intl.NumberFormat(LOCALE, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value),
};

export function formatMetric(value: number, unit: MetricUnit): string {
  return formatters[unit](value);
}

/** Relative change as a fraction, or null when there is no baseline to compare with. */
export function relativeChange(current: number, previous: number): number | null {
  return previous === 0 ? null : (current - previous) / Math.abs(previous);
}

export function formatChange(change: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  }).format(change);
}

/** Uses the viewer's time zone, so render it in the browser only. */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

/** The same on the server and in every browser, so it is safe to render on the server. */
export function formatUtcDateTime(iso: string): string {
  return new Date(iso).toISOString().slice(0, 19).replace('T', ' ');
}
