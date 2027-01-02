import { connection } from 'next/server';
import { findEvents } from '@/entities/event/simulate';
import { simulateSnapshot } from '@/entities/metric/simulate';
import { EventTable } from '@/features/events/event-table';
import { PAGE_SIZE } from '@/features/events/paging';
import { Overview } from '@/features/overview/overview';

export default async function DashboardPage() {
  await connection();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold">Pulse</h1>
      <div className="space-y-8">
        <Overview initialSnapshot={simulateSnapshot(new Date())} />
        <EventTable initialPage={findEvents({ offset: 0, limit: PAGE_SIZE })} />
      </div>
    </main>
  );
}
