import { memo } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface TrendChartProps {
  data: object[];
  xKey: string;
  series: { key: string; label: string }[];
  label: string;
}

const COLORS = [
  'var(--color-primary)',
  'var(--color-status-maintenance)',
  'var(--color-status-idle)',
  'var(--color-status-breakdown)',
  'var(--color-status-active)',
];

export const TrendChart = memo(function TrendChart({ data, xKey, series, label }: TrendChartProps) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-ink-muted">No history yet</p>;
  }
  return (
    <div role="img" aria-label={label} className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
            minTickGap={24}
          />
          <YAxis tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }} />
          <Tooltip
            contentStyle={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
            }}
          />
          <Legend />
          {series.map((item, index) => (
            <Line
              key={item.key}
              dataKey={item.key}
              name={item.label}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});
