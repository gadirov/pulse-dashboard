import { useEffect, useState } from 'react';
import { fetchEvents } from '@/entities/event/fetch';
import type { EventPage, ProductEvent } from '@/entities/event/model';
import { getPageNumbers, PAGE_SIZE } from './paging';

/** Dragging the scrollbar passes hundreds of pages. Only load where it rests. */
export const LOAD_DELAY_MS = 100;

/** Loads the pages behind the visible rows and keeps every page it has loaded. */
export function useEventRows(
  initialPage: EventPage,
  visibleRows: { start: number; end: number },
) {
  const [pages, setPages] = useState<ReadonlyMap<number, ProductEvent[]>>(
    () => new Map([[0, initialPage.events]]),
  );
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const missingPages = getPageNumbers(visibleRows).filter((page) => !pages.has(page));
  // A string, so the effect runs when the page numbers change and not on every render.
  const missingKey = missingPages.join();

  useEffect(() => {
    if (missingKey === '') return;
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setFailedKey(null);
      try {
        const loaded = await Promise.all(
          missingKey.split(',').map(async (key) => {
            const page = Number(key);
            const query = { offset: page * PAGE_SIZE, limit: PAGE_SIZE };
            const { events } = await fetchEvents(query, signal);
            return [page, events] as const;
          }),
        );
        if (!signal.aborted) setPages((current) => new Map([...current, ...loaded]));
      } catch {
        // Scrolling away aborts the request, which is not a failure.
        if (!signal.aborted) setFailedKey(missingKey);
      }
    }

    const timer = setTimeout(load, LOAD_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [missingKey, attempt]);

  return {
    /** Undefined while the row has not arrived. */
    getRow: (index: number) =>
      pages.get(Math.floor(index / PAGE_SIZE))?.[index % PAGE_SIZE],
    /** About the rows in view: an error further up does not matter here. */
    hasFailed: missingKey !== '' && failedKey === missingKey,
    retry: () => setAttempt((current) => current + 1),
  };
}
