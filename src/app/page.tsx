import { connection } from 'next/server';
import { simulateSnapshot } from '@/entities/metric/simulate';
import { Overview } from '@/features/overview/overview';

export default async function DashboardPage() {
  await connection();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold">Pulse</h1>
      <Overview initialSnapshot={simulateSnapshot(new Date())} />
    </main>
  );
}
