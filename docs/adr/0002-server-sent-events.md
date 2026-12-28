# 2. Server-sent events for live data

**Status:** accepted

## Context

The dashboard needs new numbers every few seconds. Data only flows from the server
to the browser. The options were polling, WebSockets and server-sent events (SSE).

## Decision

`/api/metrics/stream` sends SSE. Every message is a complete snapshot, not a change
to the previous one. `/api/metrics` stays for one-off reads.

- Polling is simpler, but each client asks on its own schedule and sees a new tick
  up to one polling interval late.
- WebSockets add a two-way channel we would not use, and Next.js route handlers do
  not provide one without a separate server.

## Consequences

- It is plain HTTP, and the browser's `EventSource` reconnects after a dropped
  connection.
- A client that reconnects is up to date after one message, so the server keeps no
  history and does not need `Last-Event-ID`. Ticks missed while offline are lost.
- Each open tab holds a connection. Over HTTP/1.1 browsers allow about six per
  origin, so production should serve HTTP/2.
- Hosts that limit request duration will cut the stream. The client must treat that
  as normal and reconnect.
