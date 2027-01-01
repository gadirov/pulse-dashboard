import { z } from 'zod';

/** The most rows one request may ask for. */
export const MAX_PAGE_SIZE = 200;

export const eventTypeSchema = z.enum(['pageView', 'signUp', 'purchase', 'error']);

export const productEventSchema = z.object({
  id: z.string(),
  occurredAt: z.iso.datetime(),
  type: eventTypeSchema,
  userId: z.string(),
  /** ISO 3166-1 alpha-2 code. */
  country: z.string().length(2),
});

/** Read from a URL, so the numbers arrive as strings. */
export const eventQuerySchema = z.object({
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(50),
});

export const eventPageSchema = z.object({
  /** Rows in the whole log, not in this page: the table needs it to size its scrollbar. */
  total: z.number().int(),
  events: z.array(productEventSchema),
});

export type EventType = z.infer<typeof eventTypeSchema>;
/** Not called `Event`, which is the browser's own type. */
export type ProductEvent = z.infer<typeof productEventSchema>;
export type EventQuery = z.infer<typeof eventQuerySchema>;
export type EventPage = z.infer<typeof eventPageSchema>;
