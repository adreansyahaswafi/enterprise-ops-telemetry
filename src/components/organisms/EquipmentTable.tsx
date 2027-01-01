import { DataTable, type DataTableProps } from './DataTable';
import { equipmentColumns } from './equipmentColumns';
import type { Equipment } from '@/types/equipment';

type EquipmentTableProps = Omit<DataTableProps<Equipment>, 'columns' | 'getRowId'>;

const getRowId = (equipment: Equipment) => equipment.id;

export function EquipmentTable(props: EquipmentTableProps) {
  return (
    <DataTable<Equipment>
      columns={equipmentColumns}
      getRowId={getRowId}
      emptyMessage="No equipment matches these filters"
      {...props}
    />
  );
}
