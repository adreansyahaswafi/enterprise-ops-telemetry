// @vitest-environment jsdom
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createQueryClient } from '@/app/providers/queryClient';
import { routes } from '@/app/router/routes';
import type { Role } from '@/features/authentication/permissions';
import { useAuthStore } from '@/stores/authStore';
import type { Equipment } from '@/types/equipment';

const record: Equipment = {
  id: 'eq-1',
  code: 'EXC-0001',
  name: 'Excavator one',
  category: 'Excavator',
  site: 'Medan',
  status: 'ACTIVE',
  utilization: 50,
  productivity: 100,
  lastUpdated: '2026-12-01T00:00:00Z',
  version: 1,
};

let stored = record;
let writes: unknown[] = [];

const server = setupServer(
  http.get('*/api/equipment', () =>
    HttpResponse.json({ items: [stored], page: 1, pageSize: 50, total: 1 }),
  ),
  http.get('*/api/equipment/eq-1', () => HttpResponse.json(stored)),
  http.get('*/api/equipment/eq-1/history', () =>
    HttpResponse.json({ productivity: [], statusChanges: [], alerts: [] }),
  ),
  http.put('*/api/equipment/eq-1', async ({ request }) => {
    const body = (await request.json()) as Equipment;
    writes.push(body);
    await delay(20);
    if (body.version !== stored.version) {
      return HttpResponse.json({ message: 'Changed', current: stored }, { status: 409 });
    }
    stored = { ...stored, ...body, version: stored.version + 1 };
    return HttpResponse.json(stored);
  }),
);

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  stored = record;
  writes = [];
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderAt(path: string, role: Role = 'ADMINISTRATOR') {
  useAuthStore.getState().signIn({
    token: 'test-token',
    expiresAt: Date.now() + 60_000,
    user: { id: role, name: 'Test', email: 'test@ops.test', role },
  });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );
}

async function openEditor() {
  await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
}

async function renameTo(name: string) {
  const field = screen.getByLabelText('Name');
  await userEvent.clear(field);
  await userEvent.type(field, name);
}

const save = () => userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

describe('equipment editing', () => {
  it('validates before sending anything', async () => {
    renderAt('/equipment/eq-1');
    await openEditor();
    await renameTo('ab');
    await save();

    expect(await screen.findByText('Use at least 3 characters')).toBeInTheDocument();
    expect(writes).toHaveLength(0);
  });

  it('sends one request for a double submit', async () => {
    renderAt('/equipment/eq-1');
    await openEditor();
    await renameTo('Renamed');
    await userEvent.type(screen.getByLabelText('Name'), '{Enter}{Enter}');

    expect(await screen.findByRole('heading', { name: 'EXC-0001 · Renamed' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(writes).toHaveLength(1);
  });

  it('shows both values on a conflict and overwrites only when asked', async () => {
    renderAt('/equipment/eq-1');
    await openEditor();
    await renameTo('My name');
    stored = { ...stored, name: 'Their name', version: 2 };
    await save();

    expect(await screen.findByText('Their name', { selector: 'td' })).toBeInTheDocument();
    expect(screen.getByText('My name', { selector: 'td' })).toBeInTheDocument();
    expect(screen.getAllByText('EXC-0001', { selector: 'td' })).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Overwrite with mine' }));
    await waitFor(() => expect(stored).toMatchObject({ name: 'My name', version: 3 }));
  });

  it('can take the server data instead', async () => {
    renderAt('/equipment/eq-1');
    await openEditor();
    await renameTo('My name');
    stored = { ...stored, name: 'Their name', version: 2 };
    await save();

    await userEvent.click(await screen.findByRole('button', { name: 'Use server data' }));
    expect(screen.getByLabelText('Name')).toHaveValue('Their name');
    expect(stored.version).toBe(2);
  });

  it('refetches after a delete conflict, so that retrying works', async () => {
    const versions: string[] = [];
    server.use(
      http.delete('*/api/equipment/eq-1', ({ request }) => {
        const version = new URL(request.url).searchParams.get('version') ?? '';
        versions.push(version);
        return version === String(stored.version)
          ? HttpResponse.json(stored)
          : HttpResponse.json({ message: 'Changed', current: stored }, { status: 409 });
      }),
    );
    renderAt('/equipment/eq-1');
    const deleteTwice = async () => {
      await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    };
    await screen.findByRole('button', { name: 'Delete' });
    stored = { ...stored, name: 'Their name', version: 2 };

    await deleteTwice();
    await screen.findByRole('heading', { name: 'EXC-0001 · Their name' });
    await deleteTwice();

    await waitFor(() => expect(versions).toEqual(['1', '2']));
  });

  it('hides edit and delete from an operator', async () => {
    renderAt('/equipment/eq-1', 'OPERATOR');
    await screen.findByRole('heading', { name: /EXC-0001/ });

    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });
});

describe('bulk actions', () => {
  it('updates the list at once and rolls back when the server fails', async () => {
    server.use(
      http.post('*/api/equipment/bulk', async () => {
        await delay(100);
        return HttpResponse.json({ message: 'Server error' }, { status: 500 });
      }),
    );
    renderAt('/equipment');
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Select row eq-1' }));
    await userEvent.click(screen.getByRole('button', { name: 'Set maintenance' }));
    await userEvent.click(screen.getByRole('button', { name: 'Set maintenance', hidden: false }));
    const row = () => screen.getByRole('cell', { name: 'EXC-0001' }).closest('tr');

    await waitFor(() => expect(row()).toHaveTextContent('Maintenance'));
    expect(await screen.findByText(/rolled back/)).toBeInTheDocument();
    expect(row()).toHaveTextContent('Active');
  });
});
