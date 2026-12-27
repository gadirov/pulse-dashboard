import { z } from 'zod';

export const metricIdSchema = z.enum(['activeUsers', 'revenue', 'errorRate', 'latency']);

export const metricSchema = z.object({
  id: metricIdSchema,
  label: z.string(),
  unit: z.enum(['count', 'percent', 'ms', 'usd']),
  /** Which direction is an improvement; latency going up is not good news. */
  betterWhen: z.enum(['higher', 'lower']),
  value: z.number(),
  previous: z.number(),
});

export const snapshotSchema = z.object({
  generatedAt: z.iso.datetime(),
  metrics: z.array(metricSchema),
});

export type Metric = z.infer<typeof metricSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
export type Trend = 'improved' | 'worsened' | 'unchanged';

export function getTrend({
  value,
  previous,
  betterWhen,
}: Pick<Metric, 'value' | 'previous' | 'betterWhen'>): Trend {
  if (value === previous) return 'unchanged';
  return value > previous === (betterWhen === 'higher') ? 'improved' : 'worsened';
}
