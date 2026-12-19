import { zodResolver } from '@hookform/resolvers/zod';
import { createMaterialSchema, type CreateMaterialInput, type Material } from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useCreateMaterial, useUpdateMaterial } from './api';

interface MaterialFormDialogProps {
  material: Material | null;
  onClose: () => void;
}

export function MaterialFormDialog({ material, onClose }: MaterialFormDialogProps) {
  const create = useCreateMaterial();
  const update = useUpdateMaterial();
  const mutation = material ? update : create;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateMaterialInput>({
    resolver: zodResolver(createMaterialSchema),
    defaultValues: {
      name: material?.name ?? '',
      price: material?.price ?? 0,
      imageUrl: material?.imageUrl ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    const input = { ...values, imageUrl: values.imageUrl || null };
    if (material) await update.mutateAsync({ id: material.id, input });
    else await create.mutateAsync(input);
    onClose();
  });

  return (
    <FormDialog
      title={material ? 'Edit material' : 'New material'}
      onClose={onClose}
      onSubmit={submit}
      submitting={mutation.isPending}
      error={mutation.error ? errorMessage(mutation.error) : null}
    >
      <Field label="Name" error={errors.name?.message}>
        <Input {...register('name')} autoFocus />
      </Field>
      <Field label="Price" error={errors.price?.message}>
        <Input type="number" step="0.01" min="0" {...register('price', { valueAsNumber: true })} />
      </Field>
      <Field label="Image URL (optional)" error={errors.imageUrl?.message}>
        <Input {...register('imageUrl')} />
      </Field>
    </FormDialog>
  );
}
