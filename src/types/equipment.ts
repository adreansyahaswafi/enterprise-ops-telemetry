export const EQUIPMENT_STATUSES = ['ACTIVE', 'IDLE', 'MAINTENANCE', 'BREAKDOWN'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const SITES = ['Jakarta', 'Surabaya', 'Balikpapan', 'Makassar', 'Medan'] as const;
export type Site = (typeof SITES)[number];

export const CATEGORIES = ['Excavator', 'Haul Truck', 'Bulldozer', 'Loader', 'Crane'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Equipment {
  id: string;
  code: string;
  name: string;
  category: Category;
  site: Site;
  status: EquipmentStatus;
  utilization: number;
  productivity: number;
  lastUpdated: string;
  /** Revision of the user-edited details. Equipment Events do not change it. */
  version: number;
}

export interface ProductivityPoint {
  date: string;
  productivity: number;
  utilization: number;
}
