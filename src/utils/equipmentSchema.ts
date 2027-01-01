import { z } from 'zod';
import { CATEGORIES, EQUIPMENT_STATUSES, SITES } from '../types/equipment';

/** Validation shared by the form and the mock API. */
export const equipmentSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}-\d{4}$/, 'Use three letters, a dash and four digits, such as EXC-0001'),
  name: z.string().trim().min(3, 'Use at least 3 characters').max(80, 'Use at most 80 characters'),
  category: z.enum(CATEGORIES),
  site: z.enum(SITES),
  status: z.enum(EQUIPMENT_STATUSES),
});

export type EquipmentValues = z.infer<typeof equipmentSchema>;
