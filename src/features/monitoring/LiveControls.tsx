import { Button } from '@/components/atoms/Button';
import { ConnectionStatus } from '@/components/molecules/ConnectionStatus';
import { Notification } from '@/components/molecules/Notification';
import { useMonitoringStore } from '@/stores/monitoringStore';
import { useLiveUpdates } from './useLiveUpdates';

export function LiveControls() {
  useLiveUpdates();
  const connection = useMonitoringStore((state) => state.connection);
  const paused = useMonitoringStore((state) => state.paused);
  const setPaused = useMonitoringStore((state) => state.setPaused);
  const alerts = useMonitoringStore((state) => state.newCriticalAlerts);
  const dismiss = useMonitoringStore((state) => state.dismissNotification);

  return (
    <div className="flex items-center gap-2">
      <ConnectionStatus status={connection} />
      <Button intent="secondary" size="sm" onClick={() => setPaused(!paused)}>
        {paused ? 'Resume' : 'Pause'}
      </Button>
      {alerts > 0 && (
        <Notification
          message={`${alerts.toLocaleString('en')} new critical ${alerts === 1 ? 'alert' : 'alerts'}`}
          onDismiss={dismiss}
        />
      )}
    </div>
  );
}
