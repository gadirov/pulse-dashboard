import { TICK_MS, type Snapshot } from './model';
import { simulateSnapshot } from './simulate';

/**
 * Emits the current snapshot at once, then a new one on every tick.
 *
 * It is pull-based with no buffer: a reader that falls behind skips the ticks it
 * missed and gets the current numbers, instead of a growing queue of old ones.
 */
export function createSnapshotStream(): ReadableStream<Snapshot> {
  let nextTickAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  return new ReadableStream<Snapshot>(
    {
      async pull(controller) {
        const delay = nextTickAt - Date.now();
        if (delay > 0) {
          await new Promise<void>((resolve) => {
            timer = setTimeout(resolve, delay);
          });
        }

        // A timer may fire a moment early; never repeat the tick already sent.
        const snapshot = simulateSnapshot(new Date(Math.max(Date.now(), nextTickAt)));
        nextTickAt = Date.parse(snapshot.generatedAt) + TICK_MS;
        controller.enqueue(snapshot);
      },
      cancel() {
        clearTimeout(timer);
      },
    },
    { highWaterMark: 0 },
  );
}
