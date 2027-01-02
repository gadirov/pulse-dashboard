/**
 * Rows per request. Kept out of the client files because the server page reads it too, and
 * a value imported from a `'use client'` file is only a reference there.
 */
export const PAGE_SIZE = 100;

/** Page numbers that contain the rows from `start` up to, not including, `end`. */
export function getPageNumbers({ start, end }: { start: number; end: number }): number[] {
  if (end <= start) return [];
  const first = Math.floor(start / PAGE_SIZE);
  const last = Math.floor((end - 1) / PAGE_SIZE);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}
