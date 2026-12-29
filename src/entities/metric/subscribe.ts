import { snapshotSchema, TICK_MS, type Snapshot } from './model';

const STREAM_URL = '/api/metrics/stream';

/** Three missed ticks: long enough for a slow network, short enough to notice. */
export const SILENCE_LIMIT_MS = TICK_MS * 3;

type Listener = {
  onSnapshot: (snapshot: Snapshot) => void;
  /** The last snapshot may be out of date. Can be called repeatedly until the next one. */
  onInterrupted: () => void;
};

/**
 * Subscribes to live snapshots in the browser and returns a function that stops.
 *
 * `EventSource` retries after a dropped connection, but gives up after an HTTP error
 * and does not notice a connection that stays open and goes quiet. A single timer
 * covers both: without a valid snapshot in time, it opens a new connection.
 */
export function subscribeToSnapshots({ onSnapshot, onInterrupted }: Listener) {
  let source: EventSource;
  let silenceTimer: ReturnType<typeof setTimeout>;

  function restartSilenceTimer() {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      onInterrupted();
      source.close();
      connect();
    }, SILENCE_LIMIT_MS);
  }

  function connect() {
    source = new EventSource(STREAM_URL);
    source.onerror = onInterrupted;
    source.onmessage = ({ data }: MessageEvent<string>) => {
      const snapshot = parseSnapshot(data);
      if (!snapshot) return;
      restartSilenceTimer();
      onSnapshot(snapshot);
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
