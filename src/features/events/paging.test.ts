import { expect, it } from 'vitest';
import { getPageNumbers } from './paging';

it.each([
  ['inside one page', { start: 10, end: 30 }, [0]],
  ['ending exactly at a page edge', { start: 80, end: 100 }, [0]],
  ['across a page edge', { start: 90, end: 101 }, [0, 1]],
  ['empty', { start: 0, end: 0 }, []],
])('finds the pages for a range %s', (_, range, expected) => {
  expect(getPageNumbers(range)).toEqual(expected);
});
