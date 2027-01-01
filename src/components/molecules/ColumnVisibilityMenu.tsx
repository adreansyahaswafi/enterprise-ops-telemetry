import * as Menu from '@radix-ui/react-dropdown-menu';
import { Button } from '@/components/atoms/Button';

interface ColumnVisibilityMenuProps {
  columns: { id: string; label: string }[];
  /** A column is visible unless it is set to false. */
  visibility: Record<string, boolean>;
  onChange: (visibility: Record<string, boolean>) => void;
}

export function ColumnVisibilityMenu({ columns, visibility, onChange }: ColumnVisibilityMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button intent="secondary">Columns</Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={4}
          className="z-20 min-w-44 rounded-md border border-border bg-surface p-1 shadow-md"
        >
          {columns.map((column) => (
            <Menu.CheckboxItem
              key={column.id}
              checked={visibility[column.id] !== false}
              onCheckedChange={(checked) => onChange({ ...visibility, [column.id]: checked })}
              onSelect={(event) => event.preventDefault()}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm outline-none data-highlighted:bg-surface-low"
            >
              <span className="w-3" aria-hidden>
                <Menu.ItemIndicator>✓</Menu.ItemIndicator>
              </span>
              {column.label}
            </Menu.CheckboxItem>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
