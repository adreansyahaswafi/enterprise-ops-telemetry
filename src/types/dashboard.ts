import type { EquipmentStatus } from './equipment';

export const INTERVALS = ['daily', 'weekly', 'monthly'] as const;
export type Interval = (typeof INTERVALS)[number];

export const GROUP_BY = ['site', 'category'] as const;
export type GroupBy = (typeof GROUP_BY)[number];

export interface DateRange {
  from: string;
  to: string;
}

export interface DashboardSummary {
  range: DateRange;
  total: number;
  statusCounts: Record<EquipmentStatus, number>;
  criticalAlerts: number;
  /** Null when the range holds no history. */
  utilization: number | null;
  averageProductivity: number | null;
}

export interface ProductivityTrend {
  range: DateRange;
  series: { key: string; label: string }[];
  /** One entry per period, with a value under each series key. */
  points: ({ period: string } & Record<string, number | string>)[];
}

export interface UtilizationReport {
  range: DateRange;
  rows: {
    group: string;
    utilization: number;
    productivity: number;
    equipment: number;
    active: number;
    breakdowns: number;
  }[];
}
