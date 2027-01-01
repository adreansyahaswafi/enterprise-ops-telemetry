import { Badge, type BadgeTone } from '@/components/atoms/Badge';

export type ConnectionStatusValue = 'connecting' | 'open' | 'reconnecting' | 'paused';

const STATES: Record<ConnectionStatusValue, { label: string; tone: BadgeTone }> = {
  connecting: { label: 'Connecting', tone: 'idle' },
  open: { label: 'Live', tone: 'active' },
  reconnecting: { label: 'Reconnecting', tone: 'maintenance' },
  paused: { label: 'Paused', tone: 'idle' },
};

export function ConnectionStatus({ status }: { status: ConnectionStatusValue }) {
  const { label, tone } = STATES[status];
  return (
    <Badge tone={tone} role="status">
      {label}
    </Badge>
  );
}
