// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createQueryClient } from '@/app/providers/queryClient';
import { routes } from '@/app/router/routes';
import { useAuthStore } from '@/stores/authStore';

let requests: URLSearchParams[] = [];
const lastRequest = () => Object.fromEntries(requests.at(-1) ?? []);

const server = setupServer(
  http.get('*/api/equipment', ({ request }) => {
    const query = new URL(request.url).searchParams;
    requests.push(query);
    const page = Number(query.get('page'));
    return HttpResponse.json({
      items: [
        {
          id: `eq-${page}`,
          code: `EXC-000${page}`,
          name: 'Excavator',
          category: 'Excavator',
          site: 'Medan',
          status: 'ACTIVE',
          utilization: 50,
          productivity: 100,
          lastUpdated: '2026-12-01T00:00:00Z',
          version: 1,
        },
      ],
      page,
      pageSize: Number(query.get('pageSize')),
      total: 120,
    });
  }),
);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
beforeEach(() => {
  requests = [];
  useAuthStore.getState().signIn({
    token: 'test-token',
    expiresAt: Date.now() + 60_000,
    user: { id: 'u', name: 'Test', email: 'test@ops.test', role: 'ADMINISTRATOR' },
  });
});

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

describe('equipment list', () => {
  it('sends the filters from the URL to the server', async () => {
    renderAt('/equipment?status=BREAKDOWN&sort=site:desc&page=2');

    expect(await screen.findByText('EXC-0002')).toBeInTheDocument();
    expect(lastRequest()).toMatchObject({ status: 'BREAKDOWN', sort: 'site:desc', page: '2' });
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('Breakdown');
  });

  it('debounces the search and returns to page 1', async () => {
    const router = renderAt('/equipment?page=2');
    await screen.findByText('EXC-0002');

    await userEvent.type(screen.getByRole('searchbox'), 'exc');

    await waitFor(() => expect(router.state.location.search).toBe('?search=exc'));
    await waitFor(() => expect(lastRequest()).toMatchObject({ search: 'exc', page: '1' }));
    expect(requests.map((query) => query.get('search')).filter(Boolean)).toEqual(['exc']);
  });

  it('keeps the selection across pages and clears it when a filter changes', async () => {
    const router = renderAt('/equipment');
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Select row eq-1' }));

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('EXC-0002');
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('combobox', { name: 'Site' }));
    await userEvent.click(screen.getByRole('option', { name: 'Medan' }));

    await waitFor(() => expect(router.state.location.search).toBe('?site=Medan'));
    expect(screen.queryByText('1 selected')).not.toBeInTheDocument();
  });

  it('moves back to the last page when the URL points past it', async () => {
    const router = renderAt('/equipment?page=99');
    await waitFor(() => expect(router.state.location.search).toBe('?page=3'));
  });
});
