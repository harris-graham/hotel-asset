import { useState } from 'react';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Button } from '../../components/ui/button';
import { errorMessage } from '../../lib/cn';
import { AddStockDialog } from './AddStockDialog';
import { useInventory } from './api';

export function InventoryPage() {
  const { data, isLoading, error } = useInventory();
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader title="Inventory" action={<Button onClick={() => setAdding(true)}>Add stock</Button>} />
      <DataTable
        rows={data}
        loading={isLoading}
        error={error ? errorMessage(error) : null}
        rowKey={(item) => `${item.materialId}-${item.locationId}`}
        columns={[
          { header: 'Material', cell: (item) => item.material.name },
          {
            header: 'Location',
            cell: (item) => (
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border" style={{ backgroundColor: item.location.color }} />
                {item.location.name}
              </span>
            ),
          },
          { header: 'Entity', cell: (item) => item.location.entity.name },
          { header: 'Quantity', cell: (item) => item.quantity },
        ]}
      />
      {adding && <AddStockDialog onClose={() => setAdding(false)} />}
    </>
  );
}
