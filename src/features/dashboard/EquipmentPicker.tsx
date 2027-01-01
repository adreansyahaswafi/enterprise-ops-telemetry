import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { SearchField } from '@/components/molecules/SearchField';
import { useFetch } from '@/hooks/useFetch';
import type { Paginated } from '@/types/api';
import type { Equipment } from '@/types/equipment';

export const MAX_COMPARED = 5;

export interface Compared {
  id: string;
  code: string;
}

export function EquipmentPicker({
  selected,
  onChange,
}: {
  selected: Compared[];
  onChange: (selected: Compared[]) => void;
}) {
  const [search, setSearch] = useState('');
  const full = selected.length >= MAX_COMPARED;
  const { data } = useFetch<Paginated<Equipment>>({
    url: '/equipment',
    params: { search, pageSize: 6 },
    enabled: search !== '' && !full,
  });
  const matches = search
    ? (data?.items ?? []).filter((item) => !selected.some((chosen) => chosen.id === item.id))
    : [];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          label="Compare equipment by code"
          placeholder="Compare equipment by code"
          value={search}
          onChange={setSearch}
        />
        {selected.map((item) => (
          <Button
            key={item.id}
            intent="secondary"
            size="sm"
            aria-label={`Remove ${item.code}`}
            onClick={() => onChange(selected.filter((chosen) => chosen.id !== item.id))}
          >
            {item.code} ✕
          </Button>
        ))}
      </div>
      {full && (
        <p className="text-sm text-ink-muted">You can compare up to {MAX_COMPARED} at a time.</p>
      )}
      {!full && matches.length > 0 && (
        <ul aria-label="Matching equipment" className="flex flex-wrap gap-2">
          {matches.map((item) => (
            <li key={item.id}>
              <Button
                size="sm"
                intent="secondary"
                onClick={() => {
                  onChange([...selected, { id: item.id, code: item.code }]);
                  setSearch('');
                }}
              >
                Add {item.code}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
