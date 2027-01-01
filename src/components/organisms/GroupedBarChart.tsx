import { memo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export const GroupedBarChart = memo(function GroupedBarChart({
  data,
  xKey,
  yKey,
  yLabel,
  label,
}: {
  data: object[];
  xKey: string;
  yKey: string;
  yLabel: string;
  label: string;
}) {
  return (
    <div role="img" aria-label={label} className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }} domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          />
          <Bar
            dataKey={yKey}
            name={yLabel}
            fill="var(--color-primary)"
            maxBarSize={56}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});
