import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { useFetch } from '@/hooks/useFetch';
import type { Paginated } from '@/types/api';
import type { Equipment } from '@/types/equipment';

export function EquipmentPage() {
  const { data, error, isInitialLoading, refetch } = useFetch<Paginated<Equipment>>({
    url: '/equipment',
    params: { pageSize: 1 },
  });

  return (
    <section className="space-y-3">
      <h1 className="text-xl font-semibold">Equipment</h1>
      {isInitialLoading && <Spinner label="Loading equipment" />}
      {error && (
        <>
          <Alert>{error.message}</Alert>
          <Button intent="secondary" onClick={() => void refetch()}>
            Try again
          </Button>
        </>
      )}
      {data && <p className="text-sm text-ink-muted">{data.total.toLocaleString('en')} records</p>}
    </section>
  );
}
