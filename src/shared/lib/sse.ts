/**
 * `no-transform` keeps compression from holding events back, and
 * `X-Accel-Buffering` does the same for nginx-style proxies.
 */
export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-store, no-transform',
  'X-Accel-Buffering': 'no',
};

/** JSON escapes line breaks, so the payload always fits on one `data:` line. */
export function encodeSseMessage(data: unknown): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}
