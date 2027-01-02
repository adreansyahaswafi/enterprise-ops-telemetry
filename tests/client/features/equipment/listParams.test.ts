import { describe, expect, it } from 'vitest';
import { parseListParams, toSearchParams } from '@/features/equipment/listParams';

const parse = (query: string) => parseListParams(new URLSearchParams(query));

describe('equipment list URL parameters', () => {
  it('uses defaults for an empty URL and writes nothing back', () => {
    expect(parse('')).toMatchObject({ page: 1, pageSize: 50, search: '', sort: [] });
    expect(toSearchParams(parse('')).toString()).toBe('');
  });

  it('round-trips filters and multi-column sorting', () => {
    const query =
      'search=exc&status=ACTIVE&category=Crane&site=Medan&sort=site%3Aasc%2Cutilization%3Adesc&page=3&pageSize=100';
    expect(toSearchParams(parse(query)).toString()).toBe(query);
  });

  it('ignores unknown or malformed values', () => {
    const params = parse('page=-2&pageSize=7&status=BROKEN&site=Mars&sort=password:asc');
    expect(params).toMatchObject({ page: 1, pageSize: 50, sort: [] });
    expect(params.status).toBeUndefined();
    expect(params.site).toBeUndefined();
  });
});
