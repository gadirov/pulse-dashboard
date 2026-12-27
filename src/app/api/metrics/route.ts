import { simulateSnapshot } from '@/entities/metric/simulate';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(simulateSnapshot(new Date()), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
