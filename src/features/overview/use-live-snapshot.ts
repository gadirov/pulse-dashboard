import { useEffect, useState } from 'react';
import type { Snapshot } from '@/entities/metric/model';
import { subscribeToSnapshots } from '@/entities/metric/subscribe';

/** Starts from the server-rendered snapshot and keeps the last one while disconnected. */
export function useLiveSnapshot(initialSnapshot: Snapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [isStale, setIsStale] = useState(false);

  useEffect(
    () =>
      subscribeToSnapshots({
        onSnapshot(next) {
          setSnapshot(next);
          setIsStale(false);
        },
        onInterrupted() {
          setIsStale(true);
        },
      }),
    [],
  );

  return { snapshot, isStale };
}
