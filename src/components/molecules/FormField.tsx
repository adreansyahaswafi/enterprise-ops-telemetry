import { useId, type ComponentProps } from 'react';
import { Input } from '@/components/atoms/Input';

type FormFieldProps = ComponentProps<typeof Input> & { label: string; error?: string };

export function FormField({ label, error, id, ...props }: FormFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-medium">
        {label}
      </label>
      <Input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm text-status-breakdown">
          {error}
        </p>
      )}
    </div>
  );
}
