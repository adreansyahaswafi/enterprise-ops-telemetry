// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createQueryClient } from '@/app/providers/queryClient';
import { routes } from '@/app/router/routes';
import { useAuthStore } from '@/stores/authStore';
import { usePreferencesStore } from '@/stores/preferencesStore';

let requests: URL[] = [];

const server = setupServer(
  http.get('*/api/dashboard/summary', ({ request }) => {
    requests.push(new URL(request.url));
    return HttpResponse.json({
      range: { from: '2026-11-02', to: '2026-12-01' },
      total: 10_000,
      statusCounts: { ACTIVE: 6800, IDLE: 1800, MAINTENANCE: 1000, BREAKDOWN: 400 },
      criticalAlerts: 400,
      utilization: 64.9,
      averageProductivity: 141.2,
    });
  }),
  http.get('*/api/dashboard/productivity', ({ request }) => {
    requests.push(new URL(request.url));
    return HttpResponse.json({ range: {}, series: [], points: [] });
  }),
  http.get('*/api/dashboard/utilization', ({ request }) => {
    requests.push(new URL(request.url));
    return HttpResponse.json({ range: {}, rows: [] });
  }),
);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());
beforeEach(() => {
  requests = [];
  usePreferencesStore.setState({ dateRange: { days: 30 } });
  useAuthStore.getState().signIn({
    token: 'test-token',
    expiresAt: Date.now() + 60_000,
    user: { id: 'u', name: 'Test', email: 'test@ops.test', role: 'ADMINISTRATOR' },
  });
});

function renderAt(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );
}

const lastParams = (path: string) =>
  Object.fromEntries(
    requests.filter((url) => url.pathname.endsWith(path)).at(-1)?.searchParams ?? [],
  );

async function choose(filter: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: filter }));
  await userEvent.click(screen.getByRole('option', { name: option }));
}

describe('dashboard', () => {
  it('shows the six KPIs', async () => {
    renderAt('/');

    expect(await screen.findByText('64.9%')).toBeInTheDocument();
    for (const label of [
      'Total equipment',
      'Active equipment',
      'Under maintenance',
      'Utilization',
      'Average productivity',
      'Critical alerts',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    // Shown on the KPI card and in the middle of the donut.
    expect(screen.getAllByText('10,000').length).toBeGreaterThan(0);
  });

  it('asks the server again when the date range changes', async () => {
    renderAt('/');
    await screen.findByText('64.9%');

    await userEvent.click(screen.getByRole('button', { name: '7d' }));

    await waitFor(() => expect(lastParams('summary')).toEqual({ days: '7' }));
  });

  it('shows an error with a retry', async () => {
    server.use(
      http.get('*/api/dashboard/summary', () =>
        HttpResponse.json({ message: 'Summary failed' }, { status: 404 }),
      ),
    );
    renderAt('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Summary failed');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('analytics', () => {
  it('sends the filters and shows empty states', async () => {
    renderAt('/analytics');
    expect(await screen.findAllByText('No data for these filters')).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Weekly' }));
    await choose('Group by', 'By category');

    await waitFor(() => expect(lastParams('productivity')).toMatchObject({ interval: 'weekly' }));
    await waitFor(() => expect(lastParams('utilization')).toMatchObject({ groupBy: 'category' }));
  });
});
