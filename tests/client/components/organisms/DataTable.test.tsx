// @vitest-environment jsdom
import { createColumnHelper } from '@tanstack/react-table';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableProps } from '@/components/organisms/DataTable';

interface Item {
  id: string;
  name: string;
  score: number;
}

const column = createColumnHelper<Item>();
const columns = [
  column.accessor('name', { header: 'Name' }),
  column.accessor('score', { header: 'Score', cell: (info) => `${info.getValue()} pts` }),
];
const items: Item[] = [
  { id: '1', name: 'Bravo', score: 2 },
  { id: '2', name: 'Alpha', score: 1 },
];

const renderTable = (props: Partial<DataTableProps<Item>> = {}) =>
  render(
    <DataTable<Item> columns={columns} data={items} getRowId={(item) => item.id} {...props} />,
  );

const bodyRows = () => screen.getAllByRole('row').slice(1);

afterEach(() => vi.restoreAllMocks());

describe('DataTable', () => {
  it('renders custom cells', () => {
    renderTable();
    expect(screen.getByText('2 pts')).toBeInTheDocument();
  });

  it('shows skeletons while loading, not the empty message', () => {
    renderTable({ data: [], loading: true });
    expect(screen.queryByText('No records found')).not.toBeInTheDocument();
  });

  it('shows the empty message', () => {
    renderTable({ data: [] });
    expect(screen.getByText('No records found')).toBeInTheDocument();
  });

  it('shows an error with a retry action', async () => {
    const onRetry = vi.fn();
    renderTable({ error: 'Server unavailable', onRetry });

    expect(screen.getByRole('alert')).toHaveTextContent('Server unavailable');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('sorts in the browser when sorting is not controlled', async () => {
    renderTable();
    await userEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(bodyRows()[0]).toHaveTextContent('Alpha');
  });

  it('filters in the browser', () => {
    renderTable({ globalFilter: 'alp' });
    expect(bodyRows()).toHaveLength(1);
  });

  it('hides columns', () => {
    renderTable({ columnVisibility: { score: false } });
    expect(screen.queryByText('2 pts')).not.toBeInTheDocument();
  });

  it('selects a row without triggering the row click', async () => {
    const onRowClick = vi.fn();
    const onRowSelectionChange = vi.fn();
    renderTable({ rowSelection: {}, onRowSelectionChange, onRowClick });

    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(onRowSelectionChange).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();

    await userEvent.click(screen.getByText('Alpha'));
    expect(onRowClick).toHaveBeenCalledWith(items[1]);
  });

  it('renders only a window of 10,000 rows', () => {
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(600);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(800);
    const many = Array.from({ length: 10_000 }, (_, index) => ({
      id: String(index),
      name: `Item ${index}`,
      score: index,
    }));
    renderTable({ data: many });

    expect(screen.getByText('Item 0')).toBeInTheDocument();
    expect(bodyRows().length).toBeLessThan(50);
  });
});
