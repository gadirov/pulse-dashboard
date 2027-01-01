// @vitest-environment node
import { expect, it } from 'vitest';
import { eventPageSchema } from '@/entities/event/model';
import { GET } from './route';

const get = (query: string) => GET(new Request(`http://localhost/api/events${query}`));

it('returns the requested window and lets caches keep it', async () => {
  const response = get('?offset=99990&limit=20');
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=300');

  const page = eventPageSchema.parse(await response.json());
  expect(page.total).toBe(100_000);
  expect(page.events.map(({ id }) => id)).toEqual(
    Array.from({ length: 10 }, (_, index) => `evt_${10 - index}`),
  );
});

it('works without a query', async () => {
  const page = eventPageSchema.parse(await get('').json());
  expect(page.events).toHaveLength(50);
  expect(page.events[0]?.id).toBe('evt_100000');
});

it('names the invalid field instead of guessing what was meant', async () => {
  const response = get('?offset=-5&limit=10');
  expect(response.status).toBe(400);

  const body = await response.json();
  expect(body.error).toBe('Invalid query');
  expect(Object.keys(body.fields)).toEqual(['offset']);
});
