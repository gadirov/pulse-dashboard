import { random } from '@/shared/lib/random';
import type { EventPage, EventQuery, EventType, ProductEvent } from './model';

export const EVENT_COUNT = 100_000;

/** The log is fixed in time, so a row keeps its position while someone scrolls. */
const NEWEST_AT = Date.parse('2026-12-31T00:00:00.000Z');
/** 100k events at this spacing cover about 30 days. */
const SPACING_MS = 26_000;
const USER_COUNT = 8_000;

/** Shares add up to 1. */
const TYPE_SHARES: [EventType, number][] = [
  ['pageView', 0.82],
  ['signUp', 0.06],
  ['purchase', 0.08],
  ['error', 0.04],
];

const COUNTRY_SHARES: [string, number][] = [
  ['US', 0.34],
  ['DE', 0.18],
  ['GB', 0.16],
  ['AZ', 0.12],
  ['TR', 0.12],
  ['JP', 0.08],
];

/** Each random field needs its own seed, or the fields of a row would be correlated. */
const SEEDS_PER_EVENT = 4;

function pick<T>(shares: [T, number][], roll: number): T {
  let upTo = 0;
  for (const [value, share] of shares) {
    upTo += share;
    if (roll < upTo) return value;
  }
  // Rounding can leave the sum just below 1.
  return shares[shares.length - 1]![0];
}

/** Position 0 is the newest event. Any row can be built without the ones before it. */
function simulateEvent(position: number): ProductEvent {
  const seed = position * SEEDS_PER_EVENT;
  // The jitter is below the spacing, so it never changes the order.
  const age = (position + random(seed)) * SPACING_MS;

  return {
    id: `evt_${EVENT_COUNT - position}`,
    occurredAt: new Date(NEWEST_AT - age).toISOString(),
    type: pick(TYPE_SHARES, random(seed + 1)),
    userId: `user_${Math.floor(random(seed + 2) * USER_COUNT) + 1}`,
    country: pick(COUNTRY_SHARES, random(seed + 3)),
  };
}

/** Newest first. An offset past the end gives an empty page, not an error. */
export function findEvents({ offset, limit }: EventQuery): EventPage {
  const length = Math.max(0, Math.min(limit, EVENT_COUNT - offset));
  return {
    total: EVENT_COUNT,
    events: Array.from({ length }, (_, index) => simulateEvent(offset + index)),
  };
}
