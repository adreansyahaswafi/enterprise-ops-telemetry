import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type Row,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Skeleton } from '@/components/atoms/Skeleton';
import { Alert } from '@/components/molecules/Alert';
import { PaginationControl, type PaginationState } from '@/components/molecules/PaginationControl';
import { cn } from '@/utils/cn';

const ROW_HEIGHT = 44;
/** Small tables render every row, larger ones only the visible window. */
const VIRTUALIZE_ABOVE = 100;

export interface DataTableProps<T> {
  // TanStack's column value type differs per column, so it cannot be narrowed here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[];
  data: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  /** Fetching newer data while the current rows stay visible. */
  refreshing?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: ReactNode;
  onRowClick?: (row: T) => void;
  /** Pass both for server-side sorting. Without them the table sorts in the browser. */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Client-side text filter across all columns. */
  globalFilter?: string;
  /** Server-side pagination. */
  pagination?: PaginationState;
  /** Passing this adds the selection column. */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  columnVisibility?: VisibilityState;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  loading = false,
  refreshing = false,
  error,
  onRetry,
  emptyMessage = 'No records found',
  onRowClick,
  sorting,
  onSortingChange,
  globalFilter,
  pagination,
  rowSelection,
  onRowSelectionChange,
  columnVisibility = {},
}: DataTableProps<T>) {
  const [ownSorting, setOwnSorting] = useState<SortingState>([]);
  const serverSorted = onSortingChange !== undefined;
  const selectable = rowSelection !== undefined;

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: {
      sorting: sorting ?? ownSorting,
      rowSelection: rowSelection ?? {},
      columnVisibility,
      globalFilter,
    },
    manualSorting: serverSorted,
    onSortingChange: onSortingChange ?? setOwnSorting,
    onRowSelectionChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const { rows } = table.getRowModel();
  const virtualized = rows.length > VIRTUALIZE_ABOVE;
  const virtualizer = useVirtualizer({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const items = virtualizer.getVirtualItems();
  const visibleRows = virtualized ? items.map((item) => rows[item.index] as Row<T>) : rows;
  const spaceBefore = virtualized ? (items[0]?.start ?? 0) : 0;
  const spaceAfter = virtualized ? virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0) : 0;
  const columnCount = table.getVisibleLeafColumns().length + (selectable ? 1 : 0);

  if (error) {
    return (
      <div className="space-y-3">
        <Alert>{error}</Alert>
        {onRetry && (
          <Button intent="secondary" onClick={onRetry}>
            Try again
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        ref={scrollRef}
        aria-busy={loading || refreshing}
        className={cn(
          'max-h-[60vh] overflow-auto rounded-lg border border-border bg-surface shadow-xs',
          refreshing && 'opacity-70',
        )}
      >
        <table className="w-full min-w-max text-left text-sm" aria-rowcount={rows.length + 1}>
          <thead className="sticky top-0 z-10 bg-surface-low text-xs shadow-[0_1px_0_var(--color-border)]">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {selectable && (
                  <th className="w-10 px-3 py-3">
                    <Checkbox
                      aria-label="Select all rows on this page"
                      checked={table.getIsAllRowsSelected()}
                      indeterminate={table.getIsSomeRowsSelected()}
                      // Adds or removes this page and keeps selections from other pages.
                      onCheckedChange={(checked) => table.toggleAllRowsSelected(checked)}
                    />
                  </th>
                )}
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted();
                  const content = flexRender(header.column.columnDef.header, header.getContext());
                  return (
                    <th
                      key={header.id}
                      className="px-3 py-3 font-medium whitespace-nowrap text-ink-muted"
                      aria-sort={
                        direction ? (direction === 'asc' ? 'ascending' : 'descending') : undefined
                      }
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          title="Shift-click to sort by several columns"
                          className="inline-flex cursor-pointer items-center gap-1 font-medium hover:text-ink"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {content}
                          <span aria-hidden className="min-w-3 text-xs">
                            {direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : ''}
                            {direction && table.getState().sorting.length > 1
                              ? header.column.getSortIndex() + 1
                              : ''}
                          </span>
                        </button>
                      ) : (
                        content
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 8 }, (_, index) => (
                <tr key={index} style={{ height: ROW_HEIGHT }}>
                  <td colSpan={columnCount} className="px-3">
                    <Skeleton />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount} className="px-3 py-10 text-center text-ink-muted">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {spaceBefore > 0 && (
                  <tr aria-hidden>
                    <td colSpan={columnCount} style={{ height: spaceBefore }} />
                  </tr>
                )}
                {visibleRows.map((row) => (
                  <tr
                    key={row.id}
                    style={{ height: ROW_HEIGHT }}
                    tabIndex={onRowClick ? 0 : undefined}
                    className={cn(
                      'border-b border-border last:border-0',
                      onRowClick && 'cursor-pointer hover:bg-surface-low',
                      row.getIsSelected() && 'bg-primary-soft/40',
                    )}
                    onClick={onRowClick && (() => onRowClick(row.original))}
                    onKeyDown={
                      onRowClick &&
                      ((event) => {
                        if (event.key === 'Enter' && event.target === event.currentTarget) {
                          onRowClick(row.original);
                        }
                      })
                    }
                  >
                    {selectable && (
                      // The checkbox also clicks a hidden input: neither may open the row.
                      // Keyboard users toggle the checkbox itself, so no key handler is needed.
                      <td className="px-3" onClick={(event) => event.stopPropagation()}>
                        <Checkbox
                          aria-label={`Select row ${row.id}`}
                          checked={row.getIsSelected()}
                          onCheckedChange={(checked) => row.toggleSelected(checked)}
                        />
                      </td>
                    )}
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-3 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
                {spaceAfter > 0 && (
                  <tr aria-hidden>
                    <td colSpan={columnCount} style={{ height: spaceAfter }} />
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
      {pagination && <PaginationControl {...pagination} />}
    </div>
  );
}
