import type { Entity } from '@hotel-asset/contracts';
import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { RowActions } from '../../components/RowActions';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useDeleteEntity, useEntities } from './api';
import { EntityFormDialog } from './EntityFormDialog';

export function EntitiesPage() {
  const { data, isLoading, error } = useEntities();
  const remove = useDeleteEntity();
  const [editing, setEditing] = useState<Entity | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Entity | null>(null);

  return (
    <>
      <PageHeader title="Entities" action={<Button onClick={() => setEditing('new')}>New entity</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(entity) => entity.id}
        columns={[
          { header: 'Name', cell: (entity) => entity.name },
          {
            header: '',
            cell: (entity) => (
              <RowActions onEdit={() => setEditing(entity)} onDelete={() => setDeleting(entity)} />
            ),
          },
        ]}
      />
      {editing && (
        <EntityFormDialog entity={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Delete entity "${deleting.name}"?`}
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
