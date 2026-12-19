import { zodResolver } from '@hookform/resolvers/zod';
import { addStockSchema, type AddStockInput } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input, Select } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useLocations } from '../locations/api';
import { useMaterials } from '../materials/api';
import { useAddStock } from './api';

export function AddStockDialog({ onClose }: { onClose: () => void }) {
  const materials = useMaterials();
  const locations = useLocations();
  const addStock = useAddStock();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddStockInput>({ resolver: zodResolver(addStockSchema) });

  const submit = handleSubmit(async (values) => {
    await addStock.mutateAsync(values);
    onClose();
  });

  return (
    <FormDialog
      title="Add stock"
      onClose={onClose}
      onSubmit={submit}
      submitting={addStock.isPending}
      error={addStock.error ? errorMessage(addStock.error) : null}
    >
      <Field label="Material" error={errors.materialId?.message}>
        <Select {...register('materialId', { valueAsNumber: true })}>
          <option value="">Select a material…</option>
          {materials.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Location" error={errors.locationId?.message}>
        <Select {...register('locationId', { valueAsNumber: true })}>
          <option value="">Select a location…</option>
          {locations.data?.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name} ({l.entity.name})
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Quantity" error={errors.quantity?.message}>
        <Input type="number" min="1" {...register('quantity', { valueAsNumber: true })} />
      </Field>
    </FormDialog>
  );
}
