import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, type FormEvent } from 'react';
import { Controller, useForm, type Control } from 'react-hook-form';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { FormField } from '@/components/molecules/FormField';
import { SelectField } from '@/components/molecules/SelectField';
import { CATEGORIES, EQUIPMENT_STATUSES, SITES } from '@/types/equipment';
import { equipmentSchema, type EquipmentValues } from '@/utils/equipmentSchema';
import { toLabel } from '@/utils/format';

interface EquipmentFormProps {
  defaultValues: EquipmentValues;
  submitLabel: string;
  error?: string;
  /** Must resolve when the request ends, so a second submit can be refused until then. */
  onSubmit: (values: EquipmentValues) => Promise<void>;
  onCancel: () => void;
}

const SELECTS = [
  { name: 'category', label: 'Category', values: CATEGORIES },
  { name: 'site', label: 'Site', values: SITES },
  { name: 'status', label: 'Status', values: EQUIPMENT_STATUSES },
] as const;

function SelectInput({
  control,
  name,
  label,
  values,
}: {
  control: Control<EquipmentValues>;
  name: 'category' | 'site' | 'status';
  label: string;
  values: readonly string[];
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium" aria-hidden>
        {label}
      </span>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <SelectField
            label={label}
            value={field.value}
            options={values.map((value) => ({ value, label: toLabel(value) }))}
            onChange={field.onChange}
          />
        )}
      />
    </div>
  );
}

export function EquipmentForm({
  defaultValues,
  submitLabel,
  error,
  onSubmit,
  onCancel,
}: EquipmentFormProps) {
  const { register, control, handleSubmit, formState } = useForm<EquipmentValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues,
  });
  // A disabled button alone does not stop a second Enter before the next render.
  const inFlight = useRef(false);

  const submit = (event: FormEvent) =>
    void handleSubmit(async (values) => {
      if (inFlight.current) return;
      inFlight.current = true;
      try {
        await onSubmit(values);
      } finally {
        inFlight.current = false;
      }
    })(event);

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <FormField label="Code" error={formState.errors.code?.message} {...register('code')} />
      <FormField label="Name" error={formState.errors.name?.message} {...register('name')} />
      <div className="grid gap-3 sm:grid-cols-2">
        {SELECTS.map((select) => (
          <SelectInput key={select.name} control={control} {...select} />
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button intent="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting && <Spinner label="Saving" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
