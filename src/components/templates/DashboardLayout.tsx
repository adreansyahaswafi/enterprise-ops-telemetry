import * as Dialog from '@radix-ui/react-dialog';
import { Menu } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { Brand } from '@/components/molecules/Brand';
import { HeaderControls } from './headerControls';

interface DashboardLayoutProps {
  /** Receives a callback that closes the drawer on small screens. */
  navigation: (close?: () => void) => ReactNode;
  account: ReactNode;
  controls: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({ navigation, account, controls, children }: DashboardLayoutProps) {
  const [open, setOpen] = useState(false);

  const rail = (close?: () => void) => (
    <div className="flex h-full flex-col gap-6 overflow-auto p-4">
      <Brand />
      <div className="flex-1">{navigation(close)}</div>
      {account}
    </div>
  );

  const menu = (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button intent="secondary" size="sm" className="lg:hidden" aria-label="Open menu">
          <Menu aria-hidden className="size-4" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-30 bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-30 w-64 border-r border-border bg-surface"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          {rail(() => setOpen(false))}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );

  return (
    <div className="min-h-screen lg:pl-56">
      <aside className="fixed inset-y-0 left-0 hidden w-56 border-r border-border bg-surface lg:block">
        {rail()}
      </aside>
      <HeaderControls value={{ menu, controls }}>
        <main className="px-4 pb-8 md:px-6">{children}</main>
      </HeaderControls>
    </div>
  );
}
