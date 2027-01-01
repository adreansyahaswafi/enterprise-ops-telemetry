import { cn } from '@/utils/cn';

interface SegmentedControlProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function SegmentedControl({ label, value, options, onChange }: SegmentedControlProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex gap-1 rounded-md border border-border bg-surface-low p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'cursor-pointer rounded px-3 py-1 text-xs font-medium text-ink-muted focus-visible:outline-2 focus-visible:outline-primary',
            option.value === value && 'bg-surface text-ink shadow-xs',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
