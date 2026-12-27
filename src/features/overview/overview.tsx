import type { Snapshot } from '@/entities/metric/model';
import { MetricTile } from './metric-tile';

export function Overview({ snapshot }: { snapshot: Snapshot }) {
  return (
    <section aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="mb-3 text-lg font-medium">
        Overview
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.metrics.map((metric) => (
          <MetricTile key={metric.id} metric={metric} />
        ))}
      </dl>
    </section>
  );
}
