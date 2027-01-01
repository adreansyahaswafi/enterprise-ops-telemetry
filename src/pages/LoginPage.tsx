import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { FormField } from '@/components/molecules/FormField';
import { loginSchema, type LoginValues } from '@/features/authentication/schema';
import { useMutation } from '@/hooks/useMutation';
import { useAuthStore } from '@/stores/authStore';
import type { Session } from '@/types/auth';

export function LoginPage() {
  const session = useAuthStore((state) => state.session);
  const endReason = useAuthStore((state) => state.endReason);
  const signIn = useAuthStore((state) => state.signIn);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const login = useMutation<Session, LoginValues>({ url: '/auth/login', onSuccess: signIn });
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (session) return <Navigate to={from} replace />;

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-surface p-6"
      >
        <h1 className="text-xl font-semibold text-primary">Operations Monitoring</h1>
        {endReason === 'expired' && !login.error && (
          <Alert>Your session expired. Sign in again.</Alert>
        )}
        {login.error && <Alert>{login.error.message}</Alert>}
        <FormField
          label="Email"
          type="email"
          autoComplete="username"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending && <Spinner label="Signing in" />}
          Sign in
        </Button>
        <p className="text-xs text-ink-muted">
          Demo accounts: admin@ops.test, manager@ops.test, operator@ops.test. Password: password123
        </p>
      </form>
    </main>
  );
}
