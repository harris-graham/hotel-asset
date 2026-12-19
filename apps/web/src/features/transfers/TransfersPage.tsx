import { useState } from 'react';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { useTransfers } from './api';
import { TransferFormDialog } from './TransferFormDialog';

export function TransfersPage() {
  const { data, isLoading, error } = useTransfers();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader title="Transfers" action={<Button onClick={() => setCreating(true)}>New transfer</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(transfer) => transfer.id}
        columns={[
          { header: 'Date', cell: (t) => new Date(t.createdAt).toLocaleString() },
          { header: 'Material', cell: (t) => t.material.name },
          { header: 'From', cell: (t) => t.fromLocation.name },
          { header: 'To', cell: (t) => t.toLocation.name },
          { header: 'Quantity', cell: (t) => t.quantity },
          { header: 'By', cell: (t) => t.user.username },
        ]}
      />
      {creating && <TransferFormDialog onClose={() => setCreating(false)} />}
    </>
  );
}
