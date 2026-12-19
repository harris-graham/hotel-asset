import type { Material } from '@hotel-asset/contracts';
import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { RowActions } from '../../components/RowActions';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useDeleteMaterial, useMaterials, useUnusedMaterials } from './api';
import { MaterialFormDialog } from './MaterialFormDialog';

export function MaterialsPage() {
  const [unusedOnly, setUnusedOnly] = useState(false);
  const all = useMaterials();
  const unused = useUnusedMaterials();
  const { data, isLoading, error } = unusedOnly ? unused : all;
  const remove = useDeleteMaterial();
  const [editing, setEditing] = useState<Material | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Material | null>(null);

  return (
    <>
      <PageHeader
        title="Materials"
        action={
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={unusedOnly} onChange={(e) => setUnusedOnly(e.target.checked)} />
              Unused only
            </label>
            <Button onClick={() => setEditing('new')}>New material</Button>
          </div>
        }
      />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(material) => material.id}
        columns={[
          {
            header: 'Image',
            cell: (material) =>
              material.imageUrl ? (
                <img src={material.imageUrl} alt={material.name} className="h-10 w-10 rounded object-cover" />
              ) : (
                <span className="text-slate-400">—</span>
              ),
          },
          { header: 'Name', cell: (material) => material.name },
          { header: 'Price', cell: (material) => material.price.toFixed(2) },
          {
            header: '',
            cell: (material) => (
              <RowActions onEdit={() => setEditing(material)} onDelete={() => setDeleting(material)} />
            ),
          },
        ]}
      />
      {editing && (
        <MaterialFormDialog material={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <ConfirmDialog
          message={`Delete material "${deleting.name}"?`}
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
