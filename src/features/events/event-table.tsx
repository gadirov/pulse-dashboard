'use client';

import { useRef, useState } from 'react';
import type { EventPage } from '@/entities/event/model';
import { getVisibleRows } from '@/shared/lib/visible-rows';
import { EventRow } from './event-row';
import { useEventRows } from './use-event-rows';

const VIEWPORT_HEIGHT = 480;
const ROW_HEIGHT = 40;
const OVERSCAN = 10;

/** Draws only the rows near the viewport. Empty rows above and below hold the space. */
export function EventTable({ initialPage }: { initialPage: EventPage }) {
  const { total } = initialPage;
  // The row and not the pixel, so scrolling within one row does not render again.
  const [firstRow, setFirstRow] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const { start, end } = getVisibleRows({
    firstRow,
    viewportHeight: VIEWPORT_HEIGHT,
    rowHeight: ROW_HEIGHT,
    rowCount: total,
    overscan: OVERSCAN,
  });
  const { getRow, hasFailed, retry } = useEventRows(initialPage, { start, end });

  function handleRetry() {
    // Retrying removes the button, so give keyboard focus a place to stay.
    scrollerRef.current?.focus();
    retry();
  }

  return (
    <section aria-labelledby="events-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="events-heading" className="text-lg font-medium">
          Events
        </h2>
        <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
          {/* Always rendered: screen readers announce changes inside an existing region. */}
          <p role="status" className="text-negative">
            {hasFailed && 'These events could not be loaded.'}
          </p>
          {hasFailed && (
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer underline"
            >
              Retry now
            </button>
          )}
        </div>
      </div>
      {/* Scroll anchoring is off: the browser would try to correct for the changing rows. */}
      <div
        ref={scrollerRef}
        role="group"
        aria-labelledby="events-heading"
        tabIndex={0}
        onScroll={({ currentTarget }) =>
          setFirstRow(Math.floor(currentTarget.scrollTop / ROW_HEIGHT))
        }
        style={{ height: VIEWPORT_HEIGHT }}
        className="border-line bg-surface overflow-auto rounded-lg border outline-offset-2 [overflow-anchor:none]"
      >
        <table
          aria-labelledby="events-heading"
          aria-rowcount={total + 1}
          className="w-full min-w-xl table-fixed border-separate border-spacing-0 text-left text-sm"
        >
          <thead className="bg-surface text-ink-muted sticky top-0">
            <tr
              aria-rowindex={1}
              style={{ height: ROW_HEIGHT }}
              className="*:border-line *:border-b *:px-4 *:font-medium"
            >
              <th scope="col">Time (UTC)</th>
              <th scope="col">Type</th>
              <th scope="col">User</th>
              <th scope="col">Country</th>
            </tr>
          </thead>
          <tbody>
            <tr aria-hidden style={{ height: start * ROW_HEIGHT }} />
            {Array.from({ length: end - start }, (_, offset) => start + offset).map(
              (index) => (
                <EventRow
                  key={index}
                  event={getRow(index)}
                  rowIndex={index + 2}
                  height={ROW_HEIGHT}
                />
              ),
            )}
            <tr aria-hidden style={{ height: (total - end) * ROW_HEIGHT }} />
          </tbody>
        </table>
      </div>
    </section>
  );
}
