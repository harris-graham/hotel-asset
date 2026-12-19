import { useState } from 'react';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useWriteOffs } from './api';
import { WriteOffFormDialog } from './WriteOffFormDialog';

export function WriteOffsPage() {
  const { data, isLoading, error } = useWriteOffs();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader title="Write-offs" action={<Button onClick={() => setCreating(true)}>New write-off</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(writeOff) => writeOff.id}
        columns={[
          { header: 'Date', cell: (w) => new Date(w.createdAt).toLocaleString() },
          { header: 'Material', cell: (w) => w.material.name },
          { header: 'Location', cell: (w) => w.location.name },
          { header: 'Quantity', cell: (w) => w.quantity },
          { header: 'Reason', cell: (w) => w.reason },
          { header: 'By', cell: (w) => w.user.username },
        ]}
      />
      {creating && <WriteOffFormDialog onClose={() => setCreating(false)} />}
    </>
  );
}
