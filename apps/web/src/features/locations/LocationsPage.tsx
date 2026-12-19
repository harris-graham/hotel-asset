import type { Location } from '@hotel-asset/contracts';
import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { RowActions } from '../../components/RowActions';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useDeleteLocation, useLocations } from './api';
import { LocationFormDialog } from './LocationFormDialog';

export function LocationsPage() {
  const { data, isLoading, error } = useLocations();
  const remove = useDeleteLocation();
  const [editing, setEditing] = useState<Location | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Location | null>(null);

  return (
    <>
      <PageHeader title="Locations" action={<Button onClick={() => setEditing('new')}>New location</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(location) => location.id}
        columns={[
          {
            header: 'Name',
            cell: (location) => (
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border" style={{ backgroundColor: location.color }} />
                {location.name}
              </span>
            ),
          },
          { header: 'Entity', cell: (location) => location.entity.name },
          {
            header: '',
            cell: (location) => (
              <RowActions onEdit={() => setEditing(location)} onDelete={() => setDeleting(location)} />
            ),
          },
        ]}
      />
      {editing && (
        <LocationFormDialog location={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Delete location "${deleting.name}"?`}
          busy={remove.isPending}
          error={remove.error ? errorMessage(remove.error) : null}
          onCancel={() => {
            remove.reset();
            setDeleting(null);
          }}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        />
      )}
    </>
  );
}
