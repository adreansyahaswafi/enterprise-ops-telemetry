import { createColumnHelper } from '@tanstack/react-table';
import { Badge } from '@/components/atoms/Badge';
import type { EquipmentAlert } from '@/types/equipment';
import { formatDateTime, toLabel } from '@/utils/format';

const column = createColumnHelper<EquipmentAlert>();

export const alertColumns = [
  column.accessor('severity', {
    header: 'Severity',
    cell: (info) => (
      <Badge tone={info.getValue() === 'CRITICAL' ? 'breakdown' : 'maintenance'}>
        {toLabel(info.getValue())}
      </Badge>
    ),
  }),
  column.accessor('message', { header: 'Message' }),
  column.accessor('raisedAt', {
    header: 'Raised',
    cell: (info) => formatDateTime(info.getValue()),
  }),
  column.accessor('resolvedAt', {
    header: 'Resolved',
    cell: (info) => {
      const value = info.getValue();
      return value ? formatDateTime(value) : 'Open';
    },
  }),
];
