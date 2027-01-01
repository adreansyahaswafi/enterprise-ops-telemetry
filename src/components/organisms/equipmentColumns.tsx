import { createColumnHelper } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import type { Equipment } from '@/types/equipment';
import { formatDateTime } from '@/utils/format';

const column = createColumnHelper<Equipment>();

const number = 'font-mono text-xs tabular-nums';

export const equipmentColumns = [
  column.accessor('code', {
    header: 'Code',
    cell: (info) => <span className="font-mono text-xs font-bold">{info.getValue()}</span>,
  }),
  column.accessor('name', { header: 'Name' }),
  column.accessor('category', { header: 'Category' }),
  column.accessor('site', { header: 'Site' }),
  column.accessor('status', {
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor('utilization', {
    header: 'Utilization',
    cell: (info) => <span className={number}>{info.getValue().toFixed(1)}%</span>,
    sortDescFirst: false,
  }),
  column.accessor('productivity', {
    header: 'Productivity',
    cell: (info) => <span className={number}>{info.getValue().toFixed(1)} u/hr</span>,
    sortDescFirst: false,
  }),
  column.accessor('lastUpdated', {
    header: 'Updated · Ver',
    cell: (info) => {
      const [date, time] = formatDateTime(info.getValue()).split(', ');
      return (
        <span className={`${number} block leading-4`}>
          {date}
          <span className="block text-ink-muted">
            {time} · v{info.row.original.version}
          </span>
        </span>
      );
    },
  }),
  // The click bubbles to the row, which opens the record.
  column.display({
    id: 'actions',
    header: 'Actions',
    cell: (info) => (
      <Button
        intent="secondary"
        size="sm"
        title="Inspect"
        aria-label={`Inspect ${info.row.original.code}`}
      >
        <Eye aria-hidden className="size-4" />
      </Button>
    ),
  }),
];

/** Code stays visible, so a row can always be identified. */
export const equipmentColumnOptions = [
  { id: 'name', label: 'Name' },
  { id: 'category', label: 'Category' },
  { id: 'site', label: 'Site' },
  { id: 'status', label: 'Status' },
  { id: 'utilization', label: 'Utilization' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'lastUpdated', label: 'Updated' },
];
