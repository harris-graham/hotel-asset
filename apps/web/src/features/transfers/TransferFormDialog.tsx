import { zodResolver } from '@hookform/resolvers/zod';
import { createTransferSchema, type CreateTransferInput } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input, Select } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useLocations } from '../locations/api';
import { useMaterials } from '../materials/api';
import { useCreateTransfer } from './api';

export function TransferFormDialog({ onClose }: { onClose: () => void }) {
  const materials = useMaterials();
  const locations = useLocations();
  const create = useCreateTransfer();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTransferInput>({ resolver: zodResolver(createTransferSchema) });

  const submit = handleSubmit(async (values) => {
    await create.mutateAsync(values);
    onClose();
  });

  const locationOptions = locations.data?.map((l) => (
    <option key={l.id} value={l.id}>
      {l.name} ({l.entity.name})
    </option>
  ));

  return (
    <FormDialog
      title="New transfer"
      onClose={onClose}
      onSubmit={submit}
      submitting={create.isPending}
      error={create.error ? errorMessage(create.error) : null}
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
      <Field label="From" error={errors.fromLocationId?.message}>
        <Select {...register('fromLocationId', { valueAsNumber: true })}>
          <option value="">Select a location…</option>
          {locationOptions}
        </Select>
      </Field>
      <Field label="To" error={errors.toLocationId?.message}>
        <Select {...register('toLocationId', { valueAsNumber: true })}>
          <option value="">Select a location…</option>
          {locationOptions}
        </Select>
      </Field>
      <Field label="Quantity" error={errors.quantity?.message}>
        <Input type="number" min="1" {...register('quantity', { valueAsNumber: true })} />
      </Field>
    </FormDialog>
  );
}
