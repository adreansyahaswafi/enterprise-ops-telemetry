import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Alert } from '@/components/molecules/Alert';
import { Brand } from '@/components/molecules/Brand';
import { FormField } from '@/components/molecules/FormField';
import { loginSchema, type LoginValues } from '@/features/authentication/schema';
import { useMutation } from '@/hooks/useMutation';
import { useAuthStore } from '@/stores/authStore';
import type { Session } from '@/types/auth';
import { cn } from '@/utils/cn';

// Fills the form for the mock accounts.
const DEMO_PASSWORD = 'password123';
const DEMO_ROLES = [
  { label: 'Administrator', detail: 'Full system and fleet control', email: 'admin@ops.test' },
  {
    label: 'Operations Manager',
    detail: 'Dashboard, equipment and analytics',
    email: 'manager@ops.test',
  },
  { label: 'Operator', detail: 'Dashboard and read-only equipment', email: 'operator@ops.test' },
];

export function LoginPage() {
  const session = useAuthStore((state) => state.session);
  const endReason = useAuthStore((state) => state.endReason);
  const signIn = useAuthStore((state) => state.signIn);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const login = useMutation<Session, LoginValues>({ url: '/auth/login', onSuccess: signIn });
  const { register, handleSubmit, formState, setValue, control } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const email = useWatch({ control, name: 'email' });

  if (session) return <Navigate to={from} replace />;

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="flex justify-center">
          <Brand subtitle="Enterprise Operations Platform" />
        </div>
        <form
          noValidate
          onSubmit={handleSubmit((values) => login.mutate(values))}
          className="space-y-4 rounded-lg border border-border bg-surface p-7 shadow-xs"
        >
          <div>
            <h1 className="text-xl font-semibold">Sign in to operations</h1>
            <p className="text-ink-muted">Monitor equipment, live telemetry and fleet health.</p>
          </div>
          {endReason === 'expired' && !login.error && (
            <Alert>Your session expired. Sign in again.</Alert>
          )}
          {login.error && <Alert>{login.error.message}</Alert>}

          <fieldset className="space-y-2">
            <legend className="mb-1 text-xs font-medium">Demo access role</legend>
            {DEMO_ROLES.map((role) => {
              const selected = role.email === email;
              return (
                <button
                  key={role.email}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setValue('email', role.email);
                    setValue('password', DEMO_PASSWORD);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border border-border bg-surface-low px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-primary',
                    selected && 'border-primary bg-primary-soft',
                  )}
                >
                  <span>
                    <span className="block text-xs font-semibold">{role.label}</span>
                    <span className="block text-xs text-ink-muted">{role.detail}</span>
                  </span>
                  {selected && <CircleCheck aria-hidden className="size-4 text-primary" />}
                </button>
              );
            })}
          </fieldset>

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
          <p className="border-t border-border pt-3 text-center font-mono text-xs text-ink-muted">
            Simulated sign-in · role-based access
          </p>
        </form>
      </div>
    </main>
  );
}
