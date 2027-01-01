import { Button } from '@/components/atoms/Button';

/** One notice whose text changes, so a burst of events cannot flood the screen. */
export function Notification({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-20 flex items-center gap-3 rounded-lg border border-status-breakdown bg-surface px-4 py-3 text-sm shadow-lg"
    >
      <span className="font-medium text-status-breakdown">{message}</span>
      <Button intent="secondary" size="sm" onClick={onDismiss}>
        Dismiss
      </Button>
    </div>
  );
}
