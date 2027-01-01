import type { ReactNode } from 'react';

interface DetailLayoutProps {
  header: ReactNode;
  children: ReactNode;
}

export function DetailLayout({ header, children }: DetailLayoutProps) {
  return (
    <>
      {header}
      <div className="space-y-4 pt-4">{children}</div>
    </>
  );
}
