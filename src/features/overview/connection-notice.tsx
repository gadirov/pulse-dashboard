import type { ConnectionStatus } from '@/entities/metric/subscribe';
import { formatDateTime } from '@/shared/lib/format';

type Props = {
  status: ConnectionStatus;
  /** ISO time of the numbers on screen. */
  updatedAt: string;
  onRetry: () => void;
};

export function ConnectionNotice({ status, updatedAt, onRetry }: Props) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
      {/* Always rendered: screen readers announce changes inside an existing region. */}
      <p
        role="status"
        className={status === 'unavailable' ? 'text-negative' : 'text-warning'}
      >
        {status === 'reconnecting' && 'Data is stale, reconnecting…'}
        {status === 'unavailable' && (
          <>
            Live updates are unavailable. Last updated{' '}
            <time dateTime={updatedAt}>{formatDateTime(updatedAt)}</time>.
          </>
        )}
      </p>
      {status === 'unavailable' && (
        <button type="button" onClick={onRetry} className="cursor-pointer underline">
          Retry now
        </button>
      )}
    </div>
  );
}
