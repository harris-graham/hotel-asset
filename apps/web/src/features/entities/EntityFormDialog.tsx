import { zodResolver } from '@hookform/resolvers/zod';
import { createEntitySchema, type CreateEntityInput, type Entity } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useCreateEntity, useUpdateEntity } from './api';

interface EntityFormDialogProps {
  entity: Entity | null;
  onClose: () => void;
}

export function EntityFormDialog({ entity, onClose }: EntityFormDialogProps) {
  const create = useCreateEntity();
  const update = useUpdateEntity();
  const mutation = entity ? update : create;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEntityInput>({
    resolver: zodResolver(createEntitySchema),
    defaultValues: { name: entity?.name ?? '' },
  });

  const submit = handleSubmit(async (values) => {
    if (entity) await update.mutateAsync({ id: entity.id, input: values });
    else await create.mutateAsync(values);
    onClose();
  });

  return (
    <FormDialog
      title={entity ? 'Edit entity' : 'New entity'}
      onClose={onClose}
      onSubmit={submit}
      submitting={mutation.isPending}
      error={mutation.error ? errorMessage(mutation.error) : null}
    >
      <Field label="Name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus />
      </Field>
    </FormDialog>
  );
}
