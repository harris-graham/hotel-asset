import { zodResolver } from '@hookform/resolvers/zod';
import { createWriteOffSchema, type CreateWriteOffInput } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input, Select } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useLocations } from '../locations/api';
import { useMaterials } from '../materials/api';
import { useCreateWriteOff } from './api';

export function WriteOffFormDialog({ onClose }: { onClose: () => void }) {
  const materials = useMaterials();
  const locations = useLocations();
  const create = useCreateWriteOff();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateWriteOffInput>({ resolver: zodResolver(createWriteOffSchema) });

  const submit = handleSubmit(async (values) => {
    await create.mutateAsync(values);
    onClose();
  });

  return (
    <FormDialog
      title="New write-off"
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
      <Field label="Reason" error={errors.reason?.message}>
        <Input {...register('reason')} />
      </Field>
    </FormDialog>
  );
}
