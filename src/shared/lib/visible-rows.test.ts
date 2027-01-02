import { expect, it } from 'vitest';
import { getVisibleRows } from './visible-rows';

const viewport = { viewportHeight: 400, rowHeight: 40, rowCount: 100_000, overscan: 5 };

it.each([
  ['at the top', 0, { start: 0, end: 16 }],
  ['in the middle', 50_000, { start: 49_995, end: 50_016 }],
  ['at the bottom', 99_990, { start: 99_985, end: 100_000 }],
  ['bounced above the top', -3, { start: 0, end: 16 }],
  ['bounced below the bottom', 100_004, { start: 99_994, end: 100_000 }],
])('draws only the rows near the viewport %s', (_, firstRow, expected) => {
  expect(getVisibleRows({ ...viewport, firstRow })).toEqual(expected);
});

it('draws nothing for an empty table', () => {
  expect(getVisibleRows({ ...viewport, firstRow: 0, rowCount: 0 })).toEqual({
    start: 0,
    end: 0,
  });
});
