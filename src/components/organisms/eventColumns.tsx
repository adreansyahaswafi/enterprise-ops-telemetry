import { createColumnHelper } from '@tanstack/react-table';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import type { EquipmentEvent } from '@/types/monitoring';

export type EventRow = EquipmentEvent & { key: string };

const column = createColumnHelper<EventRow>();
const time = (iso: string) => new Date(iso).toLocaleTimeString('en-GB');

const equipment = column.accessor((row) => row.code ?? row.equipmentId, {
  id: 'equipment',
  header: 'Equipment',
  enableSorting: false,
  cell: (info) => <span className="font-mono text-xs text-primary">{info.getValue()}</span>,
});
const status = column.accessor('status', {
  header: 'Status',
  enableSorting: false,
  cell: (info) => <StatusBadge status={info.getValue()} />,
});
const timestamp = column.accessor('timestamp', {
  header: 'Time',
  enableSorting: false,
  cell: (info) => <span className="font-mono text-xs">{time(info.getValue())}</span>,
});

export const streamColumns = [equipment, status, timestamp];

export const eventColumns = [
  column.accessor('eventId', {
    header: 'Event ID',
    enableSorting: false,
    cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
  }),
  equipment,
  column.accessor('site', { header: 'Site', enableSorting: false }),
  status,
  column.accessor('productivity', {
    header: 'Productivity',
    enableSorting: false,
    cell: (info) => (
      <span className="font-mono text-xs tabular-nums">{info.getValue().toFixed(1)} u/hr</span>
    ),
  }),
  timestamp,
];
