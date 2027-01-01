import { useState } from 'react';
import { Dialog } from '@/components/molecules/Dialog';
import { ConflictDialog } from '@/components/organisms/ConflictDialog';
import { EquipmentForm } from '@/components/organisms/EquipmentForm';
import { useMutation } from '@/hooks/useMutation';
import { ApiError } from '@/services/api/client';
import type { Equipment } from '@/types/equipment';
import type { EquipmentValues } from '@/utils/equipmentSchema';
import { patchEquipment } from './optimistic';

const EMPTY: EquipmentValues = {
  code: '',
  name: '',
  category: 'Excavator',
  site: 'Jakarta',
  status: 'IDLE',
};

const toValues = ({ code, name, category, site, status }: Equipment): EquipmentValues => ({
  code,
  name,
  category,
  site,
  status,
});

const currentOf = (error: ApiError) =>
  error.status === 409 ? (error.body as { current?: Equipment }).current : undefined;

interface EquipmentEditorProps {
  /** Omit to create new equipment. */
  equipment?: Equipment;
  onClose: () => void;
}

export function EquipmentEditor({ equipment, onClose }: EquipmentEditorProps) {
  // Captured when the editor opens. A background refetch must not move the version
  // forward, or a conflicting change would be overwritten without any warning.
  const [base, setBase] = useState(equipment);
  const [conflict, setConflict] = useState<{ mine: EquipmentValues; theirs: Equipment }>();

  const create = useMutation<Equipment, EquipmentValues>({
    url: '/equipment',
    invalidate: ['/equipment'],
  });
  const update = useMutation<Equipment, EquipmentValues & { id: string; version: number }>({
    url: ({ id }) => `/equipment/${id}`,
    method: 'PUT',
    body: ({ id: _id, ...values }) => values,
    optimistic: {
      urls: ({ id }) => ['/equipment', `/equipment/${id}`],
      update: (cached, { id, version: _version, ...values }) =>
        patchEquipment(cached, new Set([id]), values),
    },
    invalidate: ({ id }) => ['/equipment', `/equipment/${id}`, `/equipment/${id}/history`],
  });

  const error = (equipment ? update.error : create.error) ?? undefined;

  async function save(values: EquipmentValues, target = base) {
    try {
      if (target) {
        // The field may have changed the status while the form was open. If the user
        // left it alone, keep the live one rather than writing the old value back.
        const status =
          values.status === target.status && equipment ? equipment.status : values.status;
        await update.mutateAsync({ ...values, status, id: target.id, version: target.version });
      } else {
        await create.mutateAsync(values);
      }
      onClose();
    } catch (failure) {
      const theirs = failure instanceof ApiError ? currentOf(failure) : undefined;
      if (theirs) setConflict({ mine: values, theirs });
      // Other failures are shown on the form through the mutation state.
    }
  }

  if (conflict) {
    return (
      <ConflictDialog
        mine={conflict.mine}
        theirs={toValues(conflict.theirs)}
        onClose={onClose}
        onUseTheirs={() => {
          setBase(conflict.theirs);
          setConflict(undefined);
          update.reset();
        }}
        onOverwrite={() => {
          setConflict(undefined);
          setBase(conflict.theirs);
          void save(conflict.mine, conflict.theirs);
        }}
      />
    );
  }

  return (
    <Dialog open onClose={onClose} title={equipment ? 'Edit equipment' : 'New equipment'}>
      <EquipmentForm
        key={base?.version}
        defaultValues={base ? toValues(base) : EMPTY}
        submitLabel={equipment ? 'Save changes' : 'Create equipment'}
        error={error?.message}
        onSubmit={save}
        onCancel={onClose}
      />
    </Dialog>
  );
}
