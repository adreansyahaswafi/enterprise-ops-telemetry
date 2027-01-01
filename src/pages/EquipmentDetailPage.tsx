import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { alertColumns } from '@/components/organisms/alertColumns';
import { DataTable } from '@/components/organisms/DataTable';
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
    ['Category', item.category],
    ['Site', item.site],
    ['Utilization', `${item.utilization.toFixed(1)}%`],
    ['Productivity', `${item.productivity.toFixed(1)} units/h`],
    ['Last updated', formatDateTime(item.lastUpdated)],
    ['Version', String(item.version)],
  ];

  return (
    <DetailLayout
      back={
        <Link to="/equipment" className="text-sm font-medium text-primary underline">
          Back to equipment
        </Link>
      }
      title={
        <>
          <h1 className="text-xl font-semibold">
            {item.code} · {item.name}
          </h1>
          <StatusBadge status={item.status} />
        </>
      }
      actions={
        <>
          {canEdit && (
            <Button intent="secondary" onClick={() => setDialog('edit')}>
              Edit
            </Button>
          )}
          {canDelete && (
            <Button intent="danger" onClick={() => setDialog('delete')}>
              Delete
            </Button>
          )}
        </>
      }
      sections={[
        {
          title: 'Information',
          content: (
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          ),
        },
        {
          title: 'Productivity, last 30 days',
          content: (
            <TrendChart
              label="Daily productivity in units per hour"
              data={activity.data?.productivity ?? []}
              xKey="date"
              series={[{ key: 'productivity', label: 'Units per hour' }]}
            />
          ),
        },
        {
          title: 'Status history',
          content: (
            <ol className="space-y-2 text-sm">
              {activity.data?.statusChanges.map((change) => (
                <li key={`${change.at}-${change.status}`} className="flex flex-wrap gap-3">
                  <StatusBadge status={change.status} />
                  <span>{formatDateTime(change.at)}</span>
                  <span className="text-ink-muted">{change.changedBy}</span>
                </li>
              ))}
            </ol>
          ),
        },
        {
          title: 'Recent alerts',
          content: (
            <DataTable<EquipmentAlert>
              columns={alertColumns}
              data={activity.data?.alerts ?? []}
              getRowId={getAlertId}
              loading={activity.isInitialLoading}
              error={activity.error?.message}
              onRetry={() => void activity.refetch()}
              emptyMessage="No alerts for this equipment"
            />
          ),
        },
      ]}
    >
      {remove.error && <Alert>{remove.error.message}</Alert>}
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
