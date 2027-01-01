import { z } from 'zod';
import { eventQuerySchema } from '@/entities/event/model';
import { findEvents } from '@/entities/event/simulate';

/** `GET /api/events?offset=0&limit=50`: one window of the event log, newest first. */
export function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = eventQuerySchema.safeParse(params);

  if (!query.success) {
    return Response.json(
      { error: 'Invalid query', fields: z.flattenError(query.error).fieldErrors },
      { status: 400 },
    );
  }

  return Response.json(findEvents(query.data), {
    // The log never changes, so scrolling back does not have to ask the server again.
    headers: { 'Cache-Control': 'public, max-age=300' },
  });
}
