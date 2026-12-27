import { getTrend, type Metric, type Trend } from '@/entities/metric/model';
import { formatChange, formatMetric, relativeChange } from '@/shared/lib/format';
import { Card } from '@/shared/ui/card';

const TREND_COLOR: Record<Trend, string> = {
  improved: 'text-positive',
  worsened: 'text-negative',
  unchanged: 'text-ink-muted',
};

export function MetricTile({ metric }: { metric: Metric }) {
  const trend = getTrend(metric);
  const change = relativeChange(metric.value, metric.previous);

  return (
    <Card>
      <dt className="text-ink-muted text-sm">{metric.label}</dt>
      <dd className="mt-1 text-3xl font-semibold tabular-nums">
        {formatMetric(metric.value, metric.unit)}
      </dd>
      <dd className={`mt-2 text-sm tabular-nums ${TREND_COLOR[trend]}`}>
        {change === null ? 'No baseline' : `${formatChange(change)}, ${trend}`}
      </dd>
    </Card>
  );
}
