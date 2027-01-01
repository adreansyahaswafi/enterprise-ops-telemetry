import { useState } from 'react';
import { Input } from '@/components/atoms/Input';
import { SelectField } from '@/components/molecules/SelectField';

export type DateRangeValue = { days: number } | { from: string; to: string };

const CUSTOM = 'custom';

export function DateRangeField({
  value,
  onChange,
}: {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
}) {
  const [draft, setDraft] = useState('from' in value ? value : { from: '', to: '' });
  const [custom, setCustom] = useState('from' in value);

  // Applied only once both dates form a valid range.
  const edit = (changes: Partial<typeof draft>) => {
    const next = { ...draft, ...changes };
    setDraft(next);
    if (next.from && next.to && next.from <= next.to) onChange(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SelectField
        label="Date range"
        value={custom || !('days' in value) ? CUSTOM : String(value.days)}
        options={[
          { value: '7', label: 'Last 7 days' },
          { value: '14', label: 'Last 14 days' },
          { value: '30', label: 'Last 30 days' },
          { value: CUSTOM, label: 'Custom range' },
        ]}
        onChange={(next) => {
          setCustom(next === CUSTOM);
          if (next !== CUSTOM) onChange({ days: Number(next) });
        }}
      />
      {custom && (
        <>
          <Input
            type="date"
            aria-label="From date"
            className="w-auto"
            value={draft.from}
            onChange={(event) => edit({ from: event.target.value })}
          />
          <Input
            type="date"
            aria-label="To date"
            className="w-auto"
            value={draft.to}
            onChange={(event) => edit({ to: event.target.value })}
          />
        </>
      )}
    </div>
  );
}
