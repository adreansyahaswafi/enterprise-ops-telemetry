import { Badge, type BadgeTone } from '@/components/atoms/Badge';
import type { EquipmentStatus } from '@/types/equipment';

const STATUS: Record<EquipmentStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Active', tone: 'active' },
  IDLE: { label: 'Idle', tone: 'idle' },
  MAINTENANCE: { label: 'Maintenance', tone: 'maintenance' },
  BREAKDOWN: { label: 'Breakdown', tone: 'breakdown' },
};

export function StatusBadge({ status }: { status: EquipmentStatus }) {
  const { label, tone } = STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}
