import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@hotel-asset/contracts';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { Field } from '../../components/Field';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { errorMessage } from '../../lib/cn';
import { useAuth } from '../../lib/auth';

export function LoginPage() {
  const { user, signIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  if (user) return <Navigate to="/" replace />;

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      await signIn(values.username, values.password);
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
        <h1 className="text-xl font-semibold">Hotel Asset</h1>
        <Field label="Username" error={errors.username?.message}>
          <Input {...register('username')} autoComplete="username" autoFocus />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input type="password" {...register('password')} autoComplete="current-password" />
        </Field>
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          Sign in
        </Button>
      </form>
    </div>
  );
}
