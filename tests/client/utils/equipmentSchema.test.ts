import { describe, expect, it } from 'vitest';
import { equipmentSchema } from '@/utils/equipmentSchema';

const valid = {
  code: 'EXC-0001',
  name: 'Excavator',
  category: 'Excavator',
  site: 'Medan',
  status: 'IDLE',
};

describe('equipment validation', () => {
  it('normalizes the code and trims the name', () => {
    expect(equipmentSchema.parse({ ...valid, code: ' exc-0001 ', name: ' Rig ' })).toMatchObject({
      code: 'EXC-0001',
      name: 'Rig',
    });
  });

  it.each([
    ['code', 'EXC1'],
    ['name', '  a '],
    ['name', 'x'.repeat(81)],
    ['site', 'Mars'],
    ['status', 'ON_FIRE'],
  ])('rejects an invalid %s', (field, value) => {
    expect(equipmentSchema.safeParse({ ...valid, [field]: value }).success).toBe(false);
  });
});
