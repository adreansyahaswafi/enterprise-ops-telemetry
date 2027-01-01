import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  navigation: ReactNode;
  account: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({ navigation, account, children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-semibold text-primary">Operations Monitoring</span>
            {navigation}
          </div>
          {account}
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}
