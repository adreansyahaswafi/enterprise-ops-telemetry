import { Button } from '@/components/atoms/Button';
import { Dialog } from '@/components/molecules/Dialog';
import { cn } from '@/utils/cn';
import type { EquipmentValues } from '@/utils/equipmentSchema';
import { toLabel } from '@/utils/format';

const FIELDS = ['code', 'name', 'category', 'site', 'status'] as const;

// Only the status is an enum; codes are upper case on purpose.
const show = (field: (typeof FIELDS)[number], value: string) =>
  field === 'status' ? toLabel(value) : value;

interface ConflictDialogProps {
  mine: EquipmentValues;
  theirs: EquipmentValues;
  onUseTheirs: () => void;
  onOverwrite: () => void;
  onClose: () => void;
}

export function ConflictDialog({
  mine,
  theirs,
  onUseTheirs,
  onOverwrite,
  onClose,
}: ConflictDialogProps) {
  return (
    <Dialog
      open
      onClose={onClose}
      title="Someone else changed this equipment"
      description="Nothing has been saved. Compare the values and choose which to keep."
    >
      <table className="w-full text-left text-sm">
        <thead className="text-ink-muted">
          <tr>
            <th className="py-1 font-medium">Field</th>
            <th className="py-1 font-medium">Server value</th>
            <th className="py-1 font-medium">Your value</th>
          </tr>
        </thead>
        <tbody>
          {FIELDS.map((field) => (
            <tr
              key={field}
              className={cn(mine[field] !== theirs[field] && 'bg-status-maintenance-soft')}
            >
              <th scope="row" className="py-1 font-medium">
                {toLabel(field.toUpperCase())}
              </th>
              <td className="py-1">{show(field, theirs[field])}</td>
              <td className="py-1">{show(field, mine[field])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end gap-2">
        <Button intent="secondary" onClick={onUseTheirs}>
          Use server data
        </Button>
        <Button intent="danger" onClick={onOverwrite}>
          Overwrite with mine
        </Button>
      </div>
    </Dialog>
  );
}
