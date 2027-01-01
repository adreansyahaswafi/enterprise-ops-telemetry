import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { Card } from '@/components/molecules/Card';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { alertColumns } from '@/components/organisms/alertColumns';
import { DataTable } from '@/components/organisms/DataTable';
import { KPIGrid } from '@/components/organisms/KPIGrid';
import { PageHeader } from '@/components/organisms/PageHeader';
import { TrendChart } from '@/components/organisms/TrendChart';
import { DetailLayout } from '@/components/templates/DetailLayout';
import { usePermission } from '@/features/authentication/usePermission';
import { EquipmentEditor } from '@/features/equipment/EquipmentEditor';
import { useFetch } from '@/hooks/useFetch';
import { useMutation } from '@/hooks/useMutation';
import type { Equipment, EquipmentActivity, EquipmentAlert } from '@/types/equipment';
import { formatDateTime } from '@/utils/format';

const getAlertId = (alert: EquipmentAlert) => alert.id;

export function EquipmentDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const canEdit = usePermission('equipment:edit');
  const canDelete = usePermission('equipment:delete');
  const [dialog, setDialog] = useState<'edit' | 'delete'>();

  const equipment = useFetch<Equipment>({ url: `/equipment/${id}` });
  const activity = useFetch<EquipmentActivity>({ url: `/equipment/${id}/history` });
  const remove = useMutation<Equipment, Equipment>({
    url: (item) => `/equipment/${item.id}?version=${item.version}`,
    method: 'DELETE',
    body: () => undefined,
    // Also after a 409, so that a second attempt uses the current version.
    invalidate: (item) => ['/equipment', `/equipment/${item.id}`],
    onSuccess: () => void navigate('/equipment', { replace: true }),
  });

  const item = equipment.data;

  if (equipment.isInitialLoading) return <Spinner label="Loading equipment" />;
  if (!item) {
    return (
      <div className="space-y-3">
        <Alert>{equipment.error?.message ?? 'Equipment not found'}</Alert>
        <Link to="/equipment" className="text-sm font-medium text-primary underline">
          Back to equipment
        </Link>
      </div>
    );
  }

  const facts = [
    { label: 'Utilization', value: `${item.utilization.toFixed(1)}%`, hint: 'Current reading' },
    {
      label: 'Productivity',
      value: `${item.productivity.toFixed(1)} u/hr`,
      hint: 'Current reading',
    },
    { label: 'Category and site', value: item.category, hint: item.site },
    {
      label: 'Last telemetry',
      value: formatDateTime(item.lastUpdated),
      hint: `Version ${item.version}`,
    },
  ];

  return (
    <DetailLayout
      header={
        <PageHeader
          leading={
            <Link
              to="/equipment"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-3 text-xs font-medium hover:bg-surface-low"
            >
              <ArrowLeft aria-hidden className="size-3.5" />
              Equipment
            </Link>
          }
          title={
            <>
              <span className="font-mono text-base text-primary">{item.code}</span> · {item.name}
            </>
          }
          badge={<StatusBadge status={item.status} />}
          subtitle={`${item.site} · ${item.category}`}
          actions={
            <>
              {canEdit && (
                <Button intent="secondary" size="sm" onClick={() => setDialog('edit')}>
                  <Pencil aria-hidden className="size-3.5" />
                  Edit
                </Button>
              )}
              {canDelete && (
                <Button intent="danger" size="sm" onClick={() => setDialog('delete')}>
                  <Trash2 aria-hidden className="size-3.5" />
                  Delete
                </Button>
              )}
            </>
          }
        />
      }
    >
      {remove.error && <Alert>{remove.error.message}</Alert>}

      <KPIGrid items={facts} columns={4} />

      <Card title="30-day historical productivity" subtitle="Daily throughput in units per hour">
        <TrendChart
          label="Daily productivity in units per hour"
          data={activity.data?.productivity ?? []}
          xKey="date"
          series={[{ key: 'productivity', label: 'Units per hour' }]}
        />
      </Card>

      <div className="grid gap-4 xl:grid-cols-[2fr_3fr]">
        <Card title="Status transition history">
          <ol className="divide-y divide-border">
            {activity.data?.statusChanges.map((change) => (
              <li
                key={`${change.at}-${change.status}`}
                className="flex flex-col items-start gap-1 py-2.5"
              >
                <span className="flex items-center gap-3">
                  <StatusBadge status={change.status} />
                  <span className="text-xs text-ink-muted">{change.changedBy}</span>
                </span>
                <span className="font-mono text-xs">{formatDateTime(change.at)}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Recent asset alerts">
          <DataTable<EquipmentAlert>
            columns={alertColumns}
            data={activity.data?.alerts ?? []}
            getRowId={getAlertId}
            loading={activity.isInitialLoading}
            error={activity.error?.message}
            onRetry={() => void activity.refetch()}
            emptyMessage="No alerts for this equipment"
          />
        </Card>
      </div>

      {dialog === 'edit' && (
        <EquipmentEditor equipment={item} onClose={() => setDialog(undefined)} />
      )}
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete equipment"
        description={`${item.code} will be permanently deleted.`}
        confirmLabel="Delete"
        destructive
        pending={remove.isPending}
        onClose={() => setDialog(undefined)}
        onConfirm={() => {
          setDialog(undefined);
          remove.mutate(item);
        }}
      />
    </DetailLayout>
  );
}
