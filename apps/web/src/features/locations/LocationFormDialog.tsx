import { zodResolver } from '@hookform/resolvers/zod';
import { createLocationSchema, type CreateLocationInput, type Location } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input, Select } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useEntities } from '../entities/api';
import { useCreateLocation, useUpdateLocation } from './api';

interface LocationFormDialogProps {
  location: Location | null;
  onClose: () => void;
}

export function LocationFormDialog({ location, onClose }: LocationFormDialogProps) {
  const entities = useEntities();
  const create = useCreateLocation();
  const update = useUpdateLocation();
  const mutation = location ? update : create;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateLocationInput>({
    resolver: zodResolver(createLocationSchema),
    defaultValues: {
      name: location?.name ?? '',
      color: location?.color ?? '#4f46e5',
      entityId: location?.entityId,
    },
  });

  const submit = handleSubmit(async (values) => {
    if (location) await update.mutateAsync({ id: location.id, input: values });
    else await create.mutateAsync(values);
    onClose();
  });

  return (
    <FormDialog
      title={location ? 'Edit location' : 'New location'}
      onClose={onClose}
      onSubmit={submit}
      submitting={mutation.isPending}
      error={mutation.error ? errorMessage(mutation.error) : null}
    >
      <Field label="Name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus />
      </Field>
      <Field label="Colour" error={errors.color?.message}>
        <Input type="color" {...register('color')} className="h-10 p-1" />
      </Field>
      <Field label="Entity" error={errors.entityId?.message}>
        <Select {...register('entityId', { valueAsNumber: true })}>
          <option value="">Select an entity…</option>
          {entities.data?.map((entity) => (
            <option key={entity.id} value={entity.id}>
              {entity.name}
            </option>
          ))}
        </Select>
      </Field>
    </FormDialog>
  );
}
