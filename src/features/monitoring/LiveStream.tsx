import { DataTable } from '@/components/organisms/DataTable';
import { streamColumns, type EventRow } from '@/components/organisms/eventColumns';
import { useRecentEvents } from './useRecentEvents';

const getKey = (row: EventRow) => row.key;

export function LiveStream() {
  const rows = useRecentEvents(5);
  return (
    <DataTable<EventRow>
      columns={streamColumns}
      data={rows}
      getRowId={getKey}
      emptyMessage="Waiting for events"
    />
  );
}
