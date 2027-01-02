import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EVENT_COUNT, findEvents } from '@/entities/event/simulate';
import { EventTable } from './event-table';
import { PAGE_SIZE } from './paging';
import { LOAD_DELAY_MS } from './use-event-rows';

const ROW_HEIGHT = 40;

/** Answers from the simulated log, like the real route. */
const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
  init.signal?.throwIfAborted();
  const params = new URL(url, 'http://localhost').searchParams;
  const query = {
    offset: Number(params.get('offset')),
    limit: Number(params.get('limit')),
  };
  return Response.json(findEvents(query));
});

const requestedOffsets = () =>
  fetchMock.mock.calls.map(([url]) =>
    Number(new URL(url, 'http://localhost').searchParams.get('offset')),
  );

const scroller = () => screen.getByRole('group', { name: 'Events' });
const scrollToRow = (row: number) =>
  fireEvent.scroll(scroller(), { target: { scrollTop: row * ROW_HEIGHT } });
const rest = () => act(() => vi.advanceTimersByTimeAsync(LOAD_DELAY_MS));
const userOfRow = (row: number) =>
  findEvents({ offset: row, limit: 1 }).events[0]!.userId;
const drawnRow = (row: number) =>
  screen.getAllByRole('row').find((el) => el.ariaRowIndex === String(row + 2))!;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockClear();
  render(<EventTable initialPage={findEvents({ offset: 0, limit: PAGE_SIZE })} />);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('draws a few rows but tells assistive technology about all of them', async () => {
  await rest();
  expect(screen.getAllByRole('row').length).toBeLessThan(50);
  expect(screen.getByRole('table').ariaRowCount).toBe(String(EVENT_COUNT + 1));
  expect(within(drawnRow(0)).getByText(userOfRow(0))).toBeTruthy();
  expect(fetchMock).not.toHaveBeenCalled();
});

it('shows placeholders after a jump, then the rows of that position', async () => {
  scrollToRow(50_050);
  expect(drawnRow(50_050).textContent).toBe('…');

  await rest();
  expect(within(drawnRow(50_050)).getByText(userOfRow(50_050))).toBeTruthy();
  expect(requestedOffsets()).toEqual([50_000]);
});

it('loads only where the scrollbar comes to rest', async () => {
  scrollToRow(20_050);
  scrollToRow(40_050);
  scrollToRow(60_050);
  await rest();
  expect(requestedOffsets()).toEqual([60_000]);
});

it('does not ask again for a page it already has', async () => {
  scrollToRow(50_050);
  await rest();
  scrollToRow(0);
  await rest();
  scrollToRow(50_050);
  await rest();
  expect(within(drawnRow(50_050)).getByText(userOfRow(50_050))).toBeTruthy();
  expect(requestedOffsets()).toEqual([50_000]);
});

it('offers a retry when rows cannot be loaded', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  scrollToRow(50_050);
  await rest();
  expect(screen.getByRole('status').textContent).toBe(
    'These events could not be loaded.',
  );

  fireEvent.click(screen.getByRole('button', { name: 'Retry now' }));
  expect(document.activeElement).toBe(scroller());
  await rest();
  expect(screen.getByRole('status').textContent).toBe('');
  expect(within(drawnRow(50_050)).getByText(userOfRow(50_050))).toBeTruthy();
});

it('hides the error once the rows in view are loaded ones', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  scrollToRow(50_050);
  await rest();
  scrollToRow(0);
  expect(screen.getByRole('status').textContent).toBe('');
  expect(screen.queryByRole('button')).toBeNull();
});
