import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PreferencesState {
  equipmentColumns: Record<string, boolean>;
  setEquipmentColumns: (columns: Record<string, boolean>) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      equipmentColumns: {},
      setEquipmentColumns: (equipmentColumns) => set({ equipmentColumns }),
    }),
    { name: 'ops.preferences' },
  ),
);
