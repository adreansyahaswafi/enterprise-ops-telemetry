import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Alert } from '@/components/molecules/Alert';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { useMutation } from '@/hooks/useMutation';
import { patchEquipment, removeEquipment } from './optimistic';

type Action = 'maintenance' | 'delete';
interface BulkRequest {
  action: Action;
  ids: string[];
}

const COPY: Record<Action, { title: string; confirm: string; describe: string }> = {
  maintenance: {
    title: 'Set to maintenance',
    confirm: 'Set maintenance',
    describe: 'will be set to maintenance, replacing changes others may be making.',
  },
  delete: {
    title: 'Delete equipment',
    confirm: 'Delete',
    describe: 'will be permanently deleted.',
  },
};

export function BulkActions({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const [action, setAction] = useState<Action>();
  const bulk = useMutation<{ affected: number }, BulkRequest>({
    url: '/equipment/bulk',
    optimistic: {
      urls: () => ['/equipment'],
      update: (cached, request) =>
        request.action === 'delete'
          ? removeEquipment(cached, new Set(request.ids))
          : patchEquipment(cached, new Set(request.ids), { status: 'MAINTENANCE' }),
    },
    invalidate: ({ ids }) => ['/equipment', ...ids.map((id) => `/equipment/${id}`)],
  });

  const confirm = () => {
    if (!action) return;
    setAction(undefined);
    // Kept selected on failure, so the action can be retried.
    bulk.mutate({ action, ids }, { onSuccess: onDone });
  };

  return (
    <>
      {ids.length > 0 && (
        <>
          <Button
            intent="secondary"
            size="sm"
            disabled={bulk.isPending}
            onClick={() => setAction('maintenance')}
          >
            Set maintenance
          </Button>
          <Button
            intent="danger"
            size="sm"
            disabled={bulk.isPending}
            onClick={() => setAction('delete')}
          >
            Delete selected
          </Button>
        </>
      )}
      {bulk.error && <Alert>{bulk.error.message}. Your changes were rolled back.</Alert>}
      {action && (
        <ConfirmDialog
          open
          title={COPY[action].title}
          description={`${ids.length.toLocaleString('en')} equipment ${COPY[action].describe}`}
          confirmLabel={COPY[action].confirm}
          destructive={action === 'delete'}
          onConfirm={confirm}
          onClose={() => setAction(undefined)}
        />
      )}
    </>
  );
}
