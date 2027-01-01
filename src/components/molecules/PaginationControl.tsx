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

/** First, last and the pages around the current one. Null marks a gap. */
export function pageNumbers(page: number, pageCount: number): (number | null)[] {
  const shown = [1, page - 1, page, page + 1, pageCount].filter(
    (value, index, all) => value >= 1 && value <= pageCount && all.indexOf(value) === index,
  );
  shown.sort((a, b) => a - b);
  return shown.flatMap((value, index) => {
    const previous = shown[index - 1];
    return previous !== undefined && value - previous > 1 ? [null, value] : [value];
  });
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
  const first = total === 0 ? 0 : Math.min((page - 1) * pageSize + 1, total);
  const last = Math.min(page * pageSize, total);
  const format = (value: number) => value.toLocaleString('en');

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-ink-muted">
        Showing {format(first)}–{format(last)} of {format(total)} records
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <SelectField
          label="Rows per page"
          value={String(pageSize)}
          options={pageSizeOptions.map((size) => ({
            value: String(size),
            label: `${format(size)} rows`,
          }))}
          onChange={(value) => onPageSizeChange(Number(value))}
        />
        <Button
          intent="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        {pageNumbers(page, pageCount).map((value, index) =>
          value === null ? (
            <span key={`gap-${index}`} className="px-1 text-ink-muted">
              …
            </span>
          ) : (
            <Button
              key={value}
              size="sm"
              intent={value === page ? 'primary' : 'secondary'}
              aria-current={value === page ? 'page' : undefined}
              aria-label={`Page ${value}`}
              className="font-mono"
              onClick={() => onPageChange(value)}
            >
              {format(value)}
            </Button>
          ),
        )}
        <Button
          intent="secondary"
          size="sm"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
