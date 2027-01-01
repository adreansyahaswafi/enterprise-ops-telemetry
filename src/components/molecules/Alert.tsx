import type { ReactNode } from 'react';

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-md bg-status-breakdown-soft px-3 py-2 text-sm text-status-breakdown"
    >
      {children}
    </div>
  );
}
