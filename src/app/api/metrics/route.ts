import { getExpiry } from '@/entities/metric/model';
import { simulateSnapshot } from '@/entities/metric/simulate';

export const dynamic = 'force-dynamic';

/**
 * Everyone gets the same snapshot until the next tick, so browsers and CDNs may reuse
 * it until then. Rounding down means a cache never holds it past the tick; in the last
 * second of a tick it is not reused at all.
 */
export function GET() {
  const now = new Date();
  const snapshot = simulateSnapshot(now);
  const maxAge = Math.floor((getExpiry(snapshot) - now.getTime()) / 1000);

  return Response.json(snapshot, {
    headers: { 'Cache-Control': `public, max-age=${maxAge}` },
  });
}
