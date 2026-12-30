import { useEffect, useState } from 'react';
import type { Snapshot } from '@/entities/metric/model';
import { subscribeToSnapshots, type ConnectionStatus } from '@/entities/metric/subscribe';

/** Starts from the server-rendered snapshot and keeps the last one while disconnected. */
export function useLiveSnapshot(initialSnapshot: Snapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [status, setStatus] = useState<ConnectionStatus>('live');
  const [attempt, setAttempt] = useState(0);

  // A new attempt re-runs the effect, which closes the old connection and opens a new one.
  useEffect(
    () => subscribeToSnapshots({ onSnapshot: setSnapshot, onStatus: setStatus }),
    [attempt],
  );

  function retry() {
    setStatus('reconnecting');
    setAttempt((current) => current + 1);
  }

  return { snapshot, status, retry };
}
