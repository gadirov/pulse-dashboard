import { snapshotSchema, TICK_MS, type Snapshot } from './model';

const STREAM_URL = '/api/metrics/stream';

/** Three missed ticks: long enough for a slow network, short enough to notice. */
export const SILENCE_LIMIT_MS = TICK_MS * 3;

/** Connections in a row without a snapshot before the outage counts as a long one. */
export const SILENT_CONNECTIONS_LIMIT = 4;

/** `unavailable` still retries; it means that recovery is no longer expected soon. */
export type ConnectionStatus = 'live' | 'reconnecting' | 'unavailable';

type Listener = {
  onSnapshot: (snapshot: Snapshot) => void;
  /** Can be called repeatedly with the same status. */
  onStatus: (status: ConnectionStatus) => void;
};

/**
 * Subscribes to live snapshots in the browser and returns a function that stops.
 *
 * `EventSource` retries after a dropped connection, but gives up after an HTTP error
 * and does not notice a connection that stays open and goes quiet. A single timer
 * covers both: without a valid snapshot in time, it opens a new connection.
 *
 * A long outage is counted in connections, not measured by the clock: a laptop waking
 * from sleep has old data, but has not yet tried to reconnect.
 */
export function subscribeToSnapshots({ onSnapshot, onStatus }: Listener) {
  let source: EventSource;
  let silenceTimer: ReturnType<typeof setTimeout>;
  let silentConnections = 0;

  function reportInterruption() {
    onStatus(
      silentConnections < SILENT_CONNECTIONS_LIMIT ? 'reconnecting' : 'unavailable',
    );
  }

  function restartSilenceTimer() {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      silentConnections += 1;
      reportInterruption();
      source.close();
      connect();
    }, SILENCE_LIMIT_MS);
  }

  function connect() {
    source = new EventSource(STREAM_URL);
    source.onerror = reportInterruption;
    source.onmessage = ({ data }: MessageEvent<string>) => {
      const snapshot = parseSnapshot(data);
      if (!snapshot) return;
      silentConnections = 0;
      restartSilenceTimer();
      onSnapshot(snapshot);
      onStatus('live');
    };
    restartSilenceTimer();
  }

  connect();

  return () => {
    clearTimeout(silenceTimer);
    source.close();
  };
}

function parseSnapshot(data: string): Snapshot | null {
  try {
    return snapshotSchema.parse(JSON.parse(data));
  } catch {
    return null;
  }
}
