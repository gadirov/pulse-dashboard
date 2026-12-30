'use client';

import type { Snapshot } from '@/entities/metric/model';
import { MetricTile } from './metric-tile';
import { useLiveSnapshot } from './use-live-snapshot';

export function Overview({ initialSnapshot }: { initialSnapshot: Snapshot }) {
  const { snapshot, status } = useLiveSnapshot(initialSnapshot);

  return (
    <section aria-labelledby="overview-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="overview-heading" className="text-lg font-medium">
          Overview
        </h2>
        {/* Always rendered: screen readers announce changes inside an existing region. */}
        <p role="status" className="text-warning text-sm">
          {status !== 'live' && 'Data is stale, reconnecting…'}
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.metrics.map((metric) => (
          <MetricTile key={metric.id} metric={metric} />
        ))}
      </dl>
    </section>
  );
}
