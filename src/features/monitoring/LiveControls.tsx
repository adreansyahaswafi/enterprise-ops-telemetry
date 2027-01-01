import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { ConnectionStatus } from '@/components/molecules/ConnectionStatus';
import { Notification } from '@/components/molecules/Notification';
import { useMonitoringStore } from '@/stores/monitoringStore';

export function LiveControls() {
  const connection = useMonitoringStore((state) => state.connection);
  const paused = useMonitoringStore((state) => state.paused);
  const setPaused = useMonitoringStore((state) => state.setPaused);
  const Icon = paused ? Play : Pause;

  return (
    <div className="flex items-center gap-2">
      <ConnectionStatus status={connection} />
      <Button
        intent="secondary"
        size="sm"
        aria-label={paused ? 'Resume' : 'Pause'}
        onClick={() => setPaused(!paused)}
      >
        <Icon aria-hidden className="size-4" />
      </Button>
    </div>
  );
}

export function CriticalNotification() {
  const alerts = useMonitoringStore((state) => state.newCriticalAlerts);
  const dismiss = useMonitoringStore((state) => state.dismissNotification);
  if (alerts === 0) return null;

  return (
    <Notification
      message={`${alerts.toLocaleString('en')} new critical ${alerts === 1 ? 'alert' : 'alerts'}`}
      onDismiss={dismiss}
    />
  );
}
