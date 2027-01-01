import { Button } from '@/components/atoms/Button';
import { SelectField } from '@/components/molecules/SelectField';

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function PaginationControl({
  page,
  pageSize,
  total,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PaginationState) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">
        {total.toLocaleString('en')} records · Page {page.toLocaleString('en')} of{' '}
        {pageCount.toLocaleString('en')}
      </p>
      <div className="flex items-center gap-2">
        <SelectField
          label="Rows per page"
          value={String(pageSize)}
          options={pageSizeOptions.map((size) => ({
            value: String(size),
            label: `${size.toLocaleString('en')} rows`,
          }))}
          onChange={(value) => onPageSizeChange(Number(value))}
        />
        <Button intent="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button
          intent="secondary"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
