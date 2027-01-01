import { Activity } from 'lucide-react';

export function Brand({ subtitle = 'Enterprise Ops' }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-md bg-primary text-on-primary">
        <Activity aria-hidden className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="block font-display font-semibold">Axis Telemetry</span>
        <span className="block text-xs text-ink-muted">{subtitle}</span>
      </span>
    </div>
  );
}
