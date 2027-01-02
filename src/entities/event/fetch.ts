import { eventPageSchema, type EventPage, type EventQuery } from './model';

/** Reads one page of the log from the browser. Rejects if the answer is not a valid page. */
export async function fetchEvents(
  { offset, limit }: EventQuery,
  signal: AbortSignal,
): Promise<EventPage> {
  const params = new URLSearchParams({ offset: String(offset), limit: String(limit) });
  const response = await fetch(`/api/events?${params}`, { signal });
  if (!response.ok) throw new Error(`Events request failed with ${response.status}`);
  return eventPageSchema.parse(await response.json());
}
