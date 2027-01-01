import type { OnChangeFn, RowSelectionState, SortingState } from '@tanstack/react-table';
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { ColumnVisibilityMenu } from '@/components/molecules/ColumnVisibilityMenu';
import { equipmentColumnOptions } from '@/components/organisms/equipmentColumns';
import { EquipmentTable } from '@/components/organisms/EquipmentTable';
import { FilterToolbar } from '@/components/organisms/FilterToolbar';
import { PageHeader } from '@/components/organisms/PageHeader';
import { usePermission } from '@/features/authentication/usePermission';
import { BulkActions } from '@/features/equipment/BulkActions';
import { EquipmentEditor } from '@/features/equipment/EquipmentEditor';
import { PAGE_SIZES, serializeSort } from '@/features/equipment/listParams';
import { useListParams } from '@/features/equipment/useListParams';
import { useFetch } from '@/hooks/useFetch';
import { usePreferencesStore } from '@/stores/preferencesStore';
import type { Paginated } from '@/types/api';
import { CATEGORIES, EQUIPMENT_STATUSES, SITES, type Equipment } from '@/types/equipment';
import { cn } from '@/utils/cn';
import { toLabel } from '@/utils/format';

const ALL = 'all';
const NO_ROWS: Equipment[] = [];

const options = (allLabel: string, values: readonly string[]) => [
  { value: ALL, label: allLabel },
  ...values.map((value) => ({ value, label: toLabel(value) })),
];

const FILTERS = [
  { id: 'status', label: 'Status', options: options('All statuses', EQUIPMENT_STATUSES) },
  { id: 'category', label: 'Category', options: options('All categories', CATEGORIES) },
  { id: 'site', label: 'Site', options: options('All sites', SITES) },
] as const;

export function EquipmentPage() {
  const { params, update } = useListParams();
  const { page, pageSize, search, status, category, site, sort } = params;
  const columns = usePreferencesStore((state) => state.equipmentColumns);
  const setColumns = usePreferencesStore((state) => state.setEquipmentColumns);
  const canEdit = usePermission('equipment:edit');
  const canBulk = usePermission('equipment:delete');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const { data, error, isInitialLoading, isRefetching, refetch } = useFetch<Paginated<Equipment>>({
    url: '/equipment',
    params: {
      page,
      pageSize,
      search,
      status,
      category,
      site,
      sort: serializeSort(sort) || undefined,
    },
  });

  // Selection belongs to one set of filters: acting on rows that are no longer listed is unsafe.
  const filterKey = [search, status, category, site].join('|');
  const [selection, setSelection] = useState<{ key: string; rows: RowSelectionState }>({
    key: filterKey,
    rows: {},
  });
  const selected = selection.key === filterKey ? selection.rows : {};
  const selectedIds = Object.keys(selected).filter((id) => selected[id]);
  const selectedCount = selectedIds.length;

  const changeSelection: OnChangeFn<RowSelectionState> = (next) =>
    setSelection({ key: filterKey, rows: typeof next === 'function' ? next(selected) : next });

  const changeSorting: OnChangeFn<SortingState> = (next) =>
    update({ sort: typeof next === 'function' ? next(sort) : next });

  // A shared link or a shrinking result can point past the last page.
  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : undefined;
  useEffect(() => {
    if (!isRefetching && lastPage !== undefined && page > lastPage) {
      update({ page: lastPage }, { replace: true });
    }
  });

  return (
    <>
      <PageHeader
        title="Equipment Management"
        subtitle={
          data ? `${data.total.toLocaleString('en')} matching assets across 5 sites` : undefined
        }
      />
      <section className="space-y-4 pt-4">
        {creating && <EquipmentEditor onClose={() => setCreating(false)} />}

        <div className="rounded-lg border border-border bg-surface p-4 shadow-xs">
          <FilterToolbar
            search={{
              label: 'Search by code or name',
              value: search,
              onChange: (value) => update({ search: value }, { replace: true }),
            }}
            filters={FILTERS.map((filter) => ({
              id: filter.id,
              label: filter.label,
              options: filter.options,
              value: params[filter.id] ?? ALL,
            }))}
            onFilterChange={(id, value) => update({ [id]: value === ALL ? undefined : value })}
            onReset={() =>
              update({
                search: '',
                status: undefined,
                category: undefined,
                site: undefined,
                sort: [],
              })
            }
            actions={
              <>
                <ColumnVisibilityMenu
                  columns={equipmentColumnOptions}
                  visibility={columns}
                  onChange={setColumns}
                />
                {canEdit && (
                  <Button onClick={() => setCreating(true)}>
                    <Plus aria-hidden className="size-4" />
                    New equipment
                  </Button>
                )}
              </>
            }
          />
        </div>

        <div
          className={cn(
            'flex flex-wrap items-center gap-3 empty:hidden',
            selectedCount > 0 && 'rounded-lg border border-primary/30 bg-primary-soft px-4 py-3',
          )}
        >
          {selectedCount > 0 && (
            <>
              <span role="status" className="mr-auto font-medium">
                {selectedCount.toLocaleString('en')} selected
              </span>
              <Button intent="secondary" size="sm" onClick={() => changeSelection({})}>
                Clear selection
              </Button>
            </>
          )}
          {/* Stays mounted so a failure message survives the selection changing. */}
          {canBulk && <BulkActions ids={selectedIds} onDone={() => changeSelection({})} />}
        </div>

        <EquipmentTable
          data={data?.items ?? NO_ROWS}
          loading={isInitialLoading}
          refreshing={isRefetching}
          error={error?.message}
          onRetry={() => void refetch()}
          sorting={sort}
          onSortingChange={changeSorting}
          rowSelection={canBulk ? selected : undefined}
          onRowSelectionChange={changeSelection}
          onRowClick={(equipment) => void navigate(`/equipment/${equipment.id}`)}
          columnVisibility={columns}
          pagination={
            data && {
              page,
              pageSize,
              total: data.total,
              pageSizeOptions: PAGE_SIZES,
              onPageChange: (next) => update({ page: next }),
              onPageSizeChange: (next) => update({ pageSize: next }),
            }
          }
        />
      </section>
    </>
  );
}
