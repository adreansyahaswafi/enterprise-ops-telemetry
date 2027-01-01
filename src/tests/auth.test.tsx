// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '@/app/providers/queryClient';
import { routes } from '@/app/router/routes';
import type { Role } from '@/features/authentication/permissions';
import { useAuthStore } from '@/stores/authStore';
import type { Session } from '@/types/auth';

const sessionFor = (role: Role, ttlMs = 60_000): Session => ({
  token: 'test-token',
  expiresAt: Date.now() + ttlMs,
  user: { id: role, name: 'Test User', email: 'test@ops.test', role },
});

const server = setupServer(
  http.get('*/api/equipment', () =>
    HttpResponse.json({ items: [], page: 1, pageSize: 1, total: 10_000 }),
  ),
);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => useAuthStore.setState({ session: null, endReason: null }));
afterEach(() => {
  server.resetHandlers();
  vi.useRealTimers();
});
afterAll(() => server.close());

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

const heading = (name: string) => screen.findByRole('heading', { name });

async function submitLogin(password: string) {
  await userEvent.type(screen.getByLabelText('Email'), 'test@ops.test');
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('protected routes', () => {
  it('redirects a signed-out visitor to login, then back after signing in', async () => {
    server.use(http.post('*/api/auth/login', () => HttpResponse.json(sessionFor('OPERATOR'))));
    const router = renderAt('/equipment');

    expect(router.state.location.pathname).toBe('/login');
    await submitLogin('password123');

    expect(await heading('Equipment Management')).toBeInTheDocument();
    expect(await screen.findByText(/10,000 records/)).toBeInTheDocument();
  });

  it('shows the server message when the credentials are wrong', async () => {
    server.use(
      http.post('*/api/auth/login', () =>
        HttpResponse.json({ message: 'Email or password is incorrect' }, { status: 401 }),
      ),
    );
    renderAt('/login');
    await submitLogin('wrong');

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('blocks a restricted route opened directly and hides its link', async () => {
    useAuthStore.getState().signIn(sessionFor('OPERATOR'));
    renderAt('/analytics');

    expect(await heading('Access denied')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Site Analytics' })).not.toBeInTheDocument();
  });

  it('allows a manager into analytics', async () => {
    useAuthStore.getState().signIn(sessionFor('OPERATIONS_MANAGER'));
    renderAt('/analytics');

    expect(await heading('Site Analytics')).toBeInTheDocument();
  });
});

describe('session end', () => {
  it('signs out when the API answers 401', async () => {
    server.use(
      http.get('*/api/equipment', () => HttpResponse.json({ message: 'no' }, { status: 401 })),
    );
    useAuthStore.getState().signIn(sessionFor('OPERATOR'));
    const router = renderAt('/equipment');

    expect(await screen.findByText('Your session expired. Sign in again.')).toBeInTheDocument();
    expect(router.state.location.state).toEqual({ from: '/equipment' });
  });

  it('signs out when the session expires', () => {
    vi.useFakeTimers();
    useAuthStore.getState().signIn(sessionFor('OPERATOR', 5_000));
    renderAt('/');

    act(() => void vi.advanceTimersByTime(5_000));

    expect(screen.getByText('Your session expired. Sign in again.')).toBeInTheDocument();
  });
});
