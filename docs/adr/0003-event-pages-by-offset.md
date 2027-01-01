# 3. Event log in pages, by offset

**Status:** accepted

## Context

The event table will show a log of 100,000 rows. The browser can draw a few dozen of
them at a time. The options were sending the whole log once, pages that start after a
cursor, and pages that start at an offset.

Measured on the simulated log: all rows are 11.3 MB of JSON (1.4 MB with gzip), and a
page of 100 rows is 11 KB.

## Decision

`/api/events?offset=&limit=` returns one page and the total number of rows. A page is
at most 200 rows.

- Sending everything makes filtering instant, but every visitor downloads, parses and
  keeps rows that almost nobody scrolls to.
- A cursor is the better choice for a log that grows while it is read, but it can only
  move to the next page. Dragging the scrollbar to the middle needs row 50,000
  directly.

## Consequences

- The total is known from the first response, so the scrollbar has its final size.
- Filters have to run on the server, and the table needs a state for rows that have
  not arrived yet.
- The log is fixed. If new events were added at the top, every offset would shift and
  rows would repeat or go missing between pages. Live rows would need a fixed end
  point in each request, or a cursor.
- In a real database a large offset reads and discards every row before it. Here any
  row is computed directly, so that cost does not show.
