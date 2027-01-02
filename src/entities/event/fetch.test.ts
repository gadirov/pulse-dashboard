import { afterEach, expect, it, vi } from 'vitest';
import { fetchEvents } from './fetch';
import { findEvents } from './simulate';

const query = { offset: 200, limit: 100 };
const { signal } = new AbortController();

const answerWith = (response: Response) => {
  const fetchMock = vi.fn(async () => response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

it('asks for the requested window', async () => {
  const page = findEvents(query);
  const fetchMock = answerWith(Response.json(page));

  await expect(fetchEvents(query, signal)).resolves.toEqual(page);
  expect(fetchMock).toHaveBeenCalledWith('/api/events?offset=200&limit=100', { signal });
});

it('rejects an error status', async () => {
  answerWith(new Response(null, { status: 503 }));
  await expect(fetchEvents(query, signal)).rejects.toThrow('503');
});

it('rejects an answer that is not a page', async () => {
  answerWith(Response.json({ total: 'many' }));
  await expect(fetchEvents(query, signal)).rejects.toThrow();
});
