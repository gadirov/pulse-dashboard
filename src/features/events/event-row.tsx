import type { EventType, ProductEvent } from '@/entities/event/model';
import { formatUtcDateTime } from '@/shared/lib/format';

const TYPE_LABEL: Record<EventType, string> = {
  pageView: 'Page view',
  signUp: 'Sign-up',
  purchase: 'Purchase',
  error: 'Error',
};

type Props = {
  /** Undefined while the row has not arrived. */
  event: ProductEvent | undefined;
  /** Position in the whole table, counted from 1 with the header as the first row. */
  rowIndex: number;
  height: number;
};

export function EventRow({ event, rowIndex, height }: Props) {
  return (
    <tr
      aria-rowindex={rowIndex}
      style={{ height }}
      className="*:border-line whitespace-nowrap *:border-b *:px-4"
    >
      {event ? (
        <>
          <td className="tabular-nums">
            <time dateTime={event.occurredAt}>{formatUtcDateTime(event.occurredAt)}</time>
          </td>
          <td className={event.type === 'error' ? 'text-negative' : undefined}>
            {TYPE_LABEL[event.type]}
          </td>
          <td>{event.userId}</td>
          <td>{event.country}</td>
        </>
      ) : (
        <td colSpan={4} className="text-ink-muted">
          …
        </td>
      )}
    </tr>
  );
}
