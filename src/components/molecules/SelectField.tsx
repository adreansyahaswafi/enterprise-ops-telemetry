import * as Select from '@radix-ui/react-select';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        aria-label={label}
        className="inline-flex h-10 min-w-40 items-center justify-between gap-2 rounded-md border border-border bg-surface-low px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Select.Value />
        <Select.Icon aria-hidden>▾</Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={4}
          className="z-20 max-h-72 min-w-(--radix-select-trigger-width) overflow-auto rounded-md border border-border bg-surface shadow-md"
        >
          <Select.Viewport className="p-1">
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className="cursor-pointer rounded px-3 py-1.5 text-sm outline-none data-highlighted:bg-surface-low data-[state=checked]:font-medium data-[state=checked]:text-primary"
              >
                <Select.ItemText>{option.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
