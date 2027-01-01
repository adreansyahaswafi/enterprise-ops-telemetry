import { createColumnHelper } from '@tanstack/react-table';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import type { Equipment } from '@/types/equipment';

const column = createColumnHelper<Equipment>();
const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export const equipmentColumns = [
  column.accessor('code', { header: 'Code' }),
  column.accessor('name', { header: 'Name' }),
  column.accessor('category', { header: 'Category' }),
  column.accessor('site', { header: 'Site' }),
  column.accessor('status', {
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor('utilization', {
    header: 'Utilization',
    cell: (info) => `${info.getValue().toFixed(1)}%`,
    sortDescFirst: false,
  }),
  column.accessor('productivity', {
    header: 'Productivity (units/h)',
    cell: (info) => info.getValue().toFixed(1),
    sortDescFirst: false,
  }),
  column.accessor('lastUpdated', {
    header: 'Last updated',
    cell: (info) => dateTime.format(new Date(info.getValue())),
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
  { id: 'lastUpdated', label: 'Last updated' },
];
