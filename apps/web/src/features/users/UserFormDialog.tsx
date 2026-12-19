import { zodResolver } from '@hookform/resolvers/zod';
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserInput,
  type User,
} from '@hotel-asset/contracts';
import { useForm } from 'react-hook-form';
import { Field } from '../../components/Field';
import { FormDialog } from '../../components/FormDialog';
import { Input, Select } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useCreateUser, useUpdateUser } from './api';

interface UserFormDialogProps {
  user: User | null;
  onClose: () => void;
}

export function UserFormDialog({ user, onClose }: UserFormDialogProps) {
  const create = useCreateUser();
  const update = useUpdateUser();
  const mutation = user ? update : create;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserInput>({
    // When editing, the password is optional: leave it blank to keep the current one.
    resolver: zodResolver(user ? updateUserSchema : createUserSchema),
    defaultValues: { username: user?.username ?? '', password: '', role: user?.role ?? 'user' },
  });

  const submit = handleSubmit(async (values) => {
    if (user) {
      await update.mutateAsync({
        id: user.id,
        input: { username: values.username, role: values.role, password: values.password || undefined },
      });
    } else {
      await create.mutateAsync(values);
    }
    onClose();
  });

  return (
    <FormDialog
      title={user ? 'Edit user' : 'New user'}
      onClose={onClose}
      onSubmit={submit}
      submitting={mutation.isPending}
      error={mutation.error ? errorMessage(mutation.error) : null}
    >
      <Field label="Username" error={errors.username?.message}>
        <Input {...register('username')} autoFocus autoComplete="off" />
      </Field>
      <Field label={user ? 'New password (leave blank to keep)' : 'Password'} error={errors.password?.message}>
        <Input type="password" autoComplete="new-password" {...register('password', { setValueAs: (v: string) => v || undefined })} />
      </Field>
      <Field label="Role" error={errors.role?.message}>
        <Select {...register('role')}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
    </FormDialog>
  );
}
