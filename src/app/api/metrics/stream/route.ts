import type { Snapshot } from '@/entities/metric/model';
import { createSnapshotStream } from '@/entities/metric/stream';
import { encodeSseMessage, SSE_HEADERS } from '@/shared/lib/sse';

export const dynamic = 'force-dynamic';

export function GET() {
  const messages = new TransformStream<Snapshot, string>({
    transform(snapshot, controller) {
      controller.enqueue(encodeSseMessage(snapshot));
    },
  });

  const body = createSnapshotStream()
    .pipeThrough(messages)
    .pipeThrough(new TextEncoderStream());

  return new Response(body, { headers: SSE_HEADERS });
}
