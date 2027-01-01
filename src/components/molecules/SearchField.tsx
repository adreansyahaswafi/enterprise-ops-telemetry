import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/atoms/Input';

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delayMs?: number;
}

/** Debounced search input that follows external changes, such as browser back. */
export function SearchField({
  label,
  value,
  onChange,
  placeholder,
  delayMs = 300,
}: SearchFieldProps) {
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestOnChange = useRef(onChange);

  if (value !== synced) {
    setSynced(value);
    setDraft(value);
  }

  useEffect(() => {
    latestOnChange.current = onChange;
  });

  // A pending keystroke must not overwrite a value that changed from outside.
  useEffect(() => () => clearTimeout(timer.current), [value]);

  return (
    <Input
      type="search"
      aria-label={label}
      placeholder={placeholder}
      value={draft}
      className="sm:w-64"
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => latestOnChange.current(next), delayMs);
      }}
    />
  );
}
