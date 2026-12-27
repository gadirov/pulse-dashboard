import type { ReactNode } from 'react';

export function Card({ children }: { children: ReactNode }) {
  return <div className="border-line bg-surface rounded-lg border p-4">{children}</div>;
}
