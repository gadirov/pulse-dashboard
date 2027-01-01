// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { eventPageSchema, eventQuerySchema, MAX_PAGE_SIZE } from './model';
import { EVENT_COUNT, findEvents } from './simulate';

describe('eventQuerySchema', () => {
  it('reads numbers from URL strings', () => {
    expect(eventQuerySchema.parse({ offset: '400', limit: '100' })).toEqual({
      offset: 400,
      limit: 100,
    });
  });

  it('starts at the newest events by default', () => {
    expect(eventQuerySchema.parse({}).offset).toBe(0);
  });

  it.each([
    { offset: '-1' },
    { offset: '1.5' },
    { offset: 'abc' },
    { limit: '0' },
    { limit: String(MAX_PAGE_SIZE + 1) },
  ])('rejects %o', (query) => {
    expect(eventQuerySchema.safeParse(query).success).toBe(false);
  });
});

describe('findEvents', () => {
  const all = findEvents({ offset: 0, limit: EVENT_COUNT });

  it('matches the public contract', () => {
    const page = findEvents({ offset: 0, limit: MAX_PAGE_SIZE });
    expect(eventPageSchema.safeParse(page).success).toBe(true);
  });

  it('holds 100k events with unique ids, newest first', () => {
    expect(all.total).toBe(100_000);
    expect(new Set(all.events.map(({ id }) => id)).size).toBe(100_000);

    const times = all.events.map(({ occurredAt }) => Date.parse(occurredAt));
    expect(times.every((time, i) => i === 0 || time <= times[i - 1]!)).toBe(true);
  });

  it('gives the same rows whichever page they are read from', () => {
    expect(findEvents({ offset: 50_000, limit: 100 }).events).toEqual(
      all.events.slice(50_000, 50_100),
    );
  });

  it('cuts the last page short and is empty past the end', () => {
    expect(findEvents({ offset: EVENT_COUNT - 10, limit: 50 }).events).toHaveLength(10);
    expect(findEvents({ offset: EVENT_COUNT + 10, limit: 50 })).toEqual({
      total: EVENT_COUNT,
      events: [],
    });
  });

  it('contains every event type', () => {
    expect(new Set(all.events.map(({ type }) => type))).toEqual(
      new Set(['pageView', 'signUp', 'purchase', 'error']),
    );
  });
});
