import type { ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { SearchField } from '@/components/molecules/SearchField';
import { SelectField, type SelectOption } from '@/components/molecules/SelectField';

export interface FilterDefinition {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
}

interface FilterToolbarProps {
  search?: { label: string; value: string; onChange: (value: string) => void };
  filters: FilterDefinition[];
  onFilterChange: (id: string, value: string) => void;
  onReset?: () => void;
  actions?: ReactNode;
}

export function FilterToolbar({
  search,
  filters,
  onFilterChange,
  onReset,
  actions,
}: FilterToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {search && <SearchField {...search} placeholder={search.label} />}
      {filters.map((filter) => (
        <SelectField
          key={filter.id}
          label={filter.label}
          value={filter.value}
          options={filter.options}
          onChange={(value) => onFilterChange(filter.id, value)}
        />
      ))}
      {onReset && (
        <Button intent="secondary" onClick={onReset}>
          Reset
        </Button>
      )}
      {actions && <div className="ml-auto flex gap-2">{actions}</div>}
    </div>
  );
}
