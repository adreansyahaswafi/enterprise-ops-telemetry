import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** A preset in days, or a custom pair of ISO dates. */
export type DateRangeFilter = { days: number } | { from: string; to: string };

export type Theme = 'light' | 'dark';

interface PreferencesState {
  theme: Theme;
  toggleTheme: () => void;
  dateRange: DateRangeFilter;
  setDateRange: (dateRange: DateRangeFilter) => void;
  equipmentColumns: Record<string, boolean>;
  setEquipmentColumns: (columns: Record<string, boolean>) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      dateRange: { days: 30 },
      setDateRange: (dateRange) => set({ dateRange }),
      equipmentColumns: {},
      setEquipmentColumns: (equipmentColumns) => set({ equipmentColumns }),
    }),
    { name: 'ops.preferences' },
  ),
);
