import { PageHeader } from '../../components/PageHeader';
import { useEntities } from '../entities/api';
import { useInventory } from '../inventory/api';
import { useLocations } from '../locations/api';
import { useMaterials, useUnusedMaterials } from '../materials/api';

interface StatProps {
  label: string;
  value: number | undefined;
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-semibold">{value ?? '…'}</p>
    </div>
  );
}

export function DashboardPage() {
  const entities = useEntities();
  const locations = useLocations();
  const materials = useMaterials();
  const unused = useUnusedMaterials();
  const inventory = useInventory();
  const totalUnits = inventory.data?.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label="Entities" value={entities.data?.length} />
        <Stat label="Locations" value={locations.data?.length} />
        <Stat label="Materials" value={materials.data?.length} />
        <Stat label="Unused materials" value={unused.data?.length} />
        <Stat label="Units in stock" value={totalUnits} />
      </div>
    </>
  );
}
