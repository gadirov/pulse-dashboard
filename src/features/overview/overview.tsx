'use client';

import { useRef } from 'react';
import type { Snapshot } from '@/entities/metric/model';
import { ConnectionNotice } from './connection-notice';
import { MetricTile } from './metric-tile';
import { useLiveSnapshot } from './use-live-snapshot';

export function Overview({ initialSnapshot }: { initialSnapshot: Snapshot }) {
  const { snapshot, status, retry } = useLiveSnapshot(initialSnapshot);
  const headingRef = useRef<HTMLHeadingElement>(null);

  function handleRetry() {
    // Retrying removes the button, so give keyboard focus a place to stay.
    headingRef.current?.focus();
    retry();
  }

  return (
    <section aria-labelledby="overview-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2
          id="overview-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-medium"
        >
          Overview
        </h2>
        <ConnectionNotice
          status={status}
          updatedAt={snapshot.generatedAt}
          onRetry={handleRetry}
        />
      </div>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.metrics.map((metric) => (
          <MetricTile key={metric.id} metric={metric} />
        ))}
      </dl>
    </section>
  );
}
