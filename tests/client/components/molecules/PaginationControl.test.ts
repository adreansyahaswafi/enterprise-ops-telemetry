import { describe, expect, it } from 'vitest';
import { pageNumbers } from '@/components/molecules/PaginationControl';

describe('page numbers', () => {
  it.each([
    [1, 1, [1]],
    [1, 200, [1, 2, null, 200]],
    [100, 200, [1, null, 99, 100, 101, null, 200]],
    [3, 3, [1, 2, 3]],
  ])('for page %i of %i', (page, count, expected) => {
    expect(pageNumbers(page, count)).toEqual(expected);
  });
});
