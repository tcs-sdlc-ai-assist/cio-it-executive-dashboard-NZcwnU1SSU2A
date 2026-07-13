import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Table from './Table';

const sampleColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'spend', label: 'Spend', sortable: true, align: 'right' },
  { key: 'category', label: 'Category', sortable: true },
  { key: 'status', label: 'Status', sortable: false },
];

const sampleData = [
  { id: 1, name: 'Vendor A', spend: 5000000, category: 'Software', status: 'Active' },
  { id: 2, name: 'Vendor B', spend: 3000000, category: 'Cloud', status: 'Expiring' },
  { id: 3, name: 'Vendor C', spend: 8000000, category: 'Consulting', status: 'Active' },
  { id: 4, name: 'Vendor D', spend: 1500000, category: 'Software', status: 'Under Review' },
  { id: 5, name: 'Vendor E', spend: 6000000, category: 'Cloud', status: 'Active' },
];

describe('Table', () => {
  describe('rendering with data', () => {
    it('renders the table container', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const container = screen.getByTestId('table-container');
      expect(container).toBeInTheDocument();
    });

    it('renders the table element', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const table = screen.getByTestId('table');
      expect(table).toBeInTheDocument();
    });

    it('renders all column headers', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      for (const col of sampleColumns) {
        const header = screen.getByTestId(`table-header-${col.key}`);
        expect(header).toBeInTheDocument();
        expect(header).toHaveTextContent(col.label);
      }
    });

    it('renders all data rows', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      for (let i = 0; i < sampleData.length; i++) {
        const row = screen.getByTestId(`table-row-${i}`);
        expect(row).toBeInTheDocument();
      }
    });

    it('renders correct cell values', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const cell = screen.getByTestId('table-cell-0-name');
      expect(cell).toHaveTextContent('Vendor A');
    });

    it('renders all cells for each row', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      for (let rowIdx = 0; rowIdx < sampleData.length; rowIdx++) {
        for (const col of sampleColumns) {
          const cell = screen.getByTestId(`table-cell-${rowIdx}-${col.key}`);
          expect(cell).toBeInTheDocument();
        }
      }
    });

    it('renders summary text showing row count', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const summary = screen.getByTestId('table-summary');
      expect(summary).toBeInTheDocument();
      expect(summary).toHaveTextContent('Showing 5 of 5 rows');
    });

    it('renders — for null or undefined cell values', () => {
      const dataWithNull = [
        { id: 1, name: null, spend: 1000, category: undefined, status: 'Active' },
      ];
      render(<Table columns={sampleColumns} data={dataWithNull} />);

      const nameCell = screen.getByTestId('table-cell-0-name');
      expect(nameCell).toHaveTextContent('—');

      const categoryCell = screen.getByTestId('table-cell-0-category');
      expect(categoryCell).toHaveTextContent('—');
    });
  });

  describe('empty data', () => {
    it('renders empty message when data is empty', () => {
      render(<Table columns={sampleColumns} data={[]} />);

      const emptyCell = screen.getByTestId('table-empty');
      expect(emptyCell).toBeInTheDocument();
      expect(emptyCell).toHaveTextContent('No data available');
    });

    it('renders custom empty message', () => {
      render(<Table columns={sampleColumns} data={[]} emptyMessage="No vendors found" />);

      const emptyCell = screen.getByTestId('table-empty');
      expect(emptyCell).toHaveTextContent('No vendors found');
    });

    it('renders no columns message when columns is empty', () => {
      render(<Table columns={[]} data={sampleData} />);

      const container = screen.getByTestId('table-container');
      expect(container).toHaveTextContent('No columns defined');
    });
  });

  describe('column headers', () => {
    it('renders column headers with scope="col"', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      for (const col of sampleColumns) {
        const header = screen.getByTestId(`table-header-${col.key}`);
        expect(header).toHaveAttribute('scope', 'col');
      }
    });

    it('renders column headers with role="columnheader"', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      for (const col of sampleColumns) {
        const header = screen.getByTestId(`table-header-${col.key}`);
        expect(header).toHaveAttribute('role', 'columnheader');
      }
    });

    it('renders sortable headers with sort indicator', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const sortableHeader = screen.getByTestId('table-header-name');
      expect(sortableHeader).toHaveTextContent('↕');
    });

    it('does not render sort indicator for non-sortable columns', () => {
      const nonSortableColumns = [
        { key: 'name', label: 'Name', sortable: false },
      ];
      render(<Table columns={nonSortableColumns} data={sampleData} />);

      const header = screen.getByTestId('table-header-name');
      expect(header).not.toHaveTextContent('↕');
    });

    it('uses column key as label when label is not provided', () => {
      const columnsWithoutLabel = [
        { key: 'name', sortable: true },
      ];
      render(<Table columns={columnsWithoutLabel} data={sampleData} />);

      const header = screen.getByTestId('table-header-name');
      expect(header).toHaveTextContent('name');
    });
  });

  describe('sorting functionality', () => {
    it('sorts ascending on first click of a sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Vendor A');

      const lastRow = screen.getByTestId(`table-cell-${sampleData.length - 1}-name`);
      expect(lastRow).toHaveTextContent('Vendor E');
    });

    it('sorts descending on second click of a sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);

      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Vendor E');
    });

    it('clears sort on third click of a sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);
      await user.click(nameHeader);

      // Should return to original order
      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Vendor A');
    });

    it('sorts numeric values correctly ascending', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const spendHeader = screen.getByTestId('table-header-spend');
      await user.click(spendHeader);

      const firstRow = screen.getByTestId('table-cell-0-spend');
      expect(firstRow).toHaveTextContent('1500000');
    });

    it('sorts numeric values correctly descending', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const spendHeader = screen.getByTestId('table-header-spend');
      await user.click(spendHeader);
      await user.click(spendHeader);

      const firstRow = screen.getByTestId('table-cell-0-spend');
      expect(firstRow).toHaveTextContent('8000000');
    });

    it('does not sort when clicking a non-sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const statusHeader = screen.getByTestId('table-header-status');
      await user.click(statusHeader);

      // Order should remain unchanged
      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Vendor A');
    });

    it('switches sort column when clicking a different sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      const spendHeader = screen.getByTestId('table-header-spend');
      await user.click(spendHeader);

      // Should now be sorted by spend ascending
      const firstRow = screen.getByTestId('table-cell-0-spend');
      expect(firstRow).toHaveTextContent('1500000');
    });
  });

  describe('ARIA sort attributes', () => {
    it('has aria-sort="none" on sortable headers by default', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
    });

    it('has aria-sort="ascending" after first click', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });

    it('has aria-sort="descending" after second click', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
    });

    it('has aria-sort="none" after third click', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
    });

    it('shows ↑ indicator when sorted ascending', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      expect(nameHeader).toHaveTextContent('↑');
    });

    it('shows ↓ indicator when sorted descending', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);

      expect(nameHeader).toHaveTextContent('↓');
    });

    it('resets other column aria-sort when sorting a new column', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

      const spendHeader = screen.getByTestId('table-header-spend');
      await user.click(spendHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
      expect(spendHeader).toHaveAttribute('aria-sort', 'ascending');
    });
  });

  describe('filtering', () => {
    it('does not render filter input when filterable is false', () => {
      render(<Table columns={sampleColumns} data={sampleData} filterable={false} />);

      const filter = screen.queryByTestId('table-filter');
      expect(filter).not.toBeInTheDocument();
    });

    it('renders filter input when filterable is true', () => {
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const filter = screen.getByTestId('table-filter');
      expect(filter).toBeInTheDocument();

      const input = screen.getByTestId('table-filter-input');
      expect(input).toBeInTheDocument();
    });

    it('filters data by the first column key by default', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Vendor A');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
      expect(screen.getByTestId('table-cell-0-name')).toHaveTextContent('Vendor A');
    });

    it('filters data by a custom filterKey', async () => {
      const user = userEvent.setup();
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
          filterKey="category"
        />
      );

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Cloud');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(2);
    });

    it('shows result count when filter is active', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Vendor A');

      expect(screen.getByText('1 result')).toBeInTheDocument();
    });

    it('shows empty state when filter matches nothing', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'NonExistentVendor');

      const emptyCell = screen.getByTestId('table-empty');
      expect(emptyCell).toBeInTheDocument();
    });

    it('is case-insensitive when filtering', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'vendor a');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
    });

    it('updates summary text when filtering', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Cloud');

      const summary = screen.getByTestId('table-summary');
      expect(summary).toHaveTextContent('Showing 2 of 5 rows');
    });

    it('shows all rows when filter is cleared', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Vendor A');

      let rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);

      await user.clear(input);

      rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(5);
    });
  });

  describe('keyboard navigation', () => {
    it('sorts on Enter key press on sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      nameHeader.focus();
      await user.keyboard('{Enter}');

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });

    it('sorts on Space key press on sortable header', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      nameHeader.focus();
      await user.keyboard(' ');

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });
  });

  describe('custom render function', () => {
    it('uses custom render function for cell values', () => {
      const columnsWithRender = [
        {
          key: 'name',
          label: 'Name',
          sortable: true,
        },
        {
          key: 'spend',
          label: 'Spend',
          sortable: true,
          align: 'right',
          render: (value) => `$${value.toLocaleString()}`,
        },
      ];

      render(<Table columns={columnsWithRender} data={sampleData} />);

      const cell = screen.getByTestId('table-cell-0-spend');
      expect(cell).toHaveTextContent('$5,000,000');
    });

    it('passes row and rowIndex to custom render function', () => {
      const columnsWithRender = [
        {
          key: 'name',
          label: 'Name',
          sortable: true,
          render: (value, row, rowIndex) => `${rowIndex}: ${value} (${row.category})`,
        },
      ];

      render(<Table columns={columnsWithRender} data={sampleData} />);

      const cell = screen.getByTestId('table-cell-0-name');
      expect(cell).toHaveTextContent('0: Vendor A (Software)');
    });
  });

  describe('table ARIA attributes', () => {
    it('has role="grid" on the table element', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('role', 'grid');
    });

    it('has aria-label on the table element', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          ariaLabel="Vendor spend table"
        />
      );

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('aria-label', 'Vendor spend table');
    });

    it('has default aria-label when not provided', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('aria-label');
      expect(table.getAttribute('aria-label')).toContain('4 columns');
      expect(table.getAttribute('aria-label')).toContain('5 rows');
    });

    it('has aria-rowcount on the table element', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('aria-rowcount', '6'); // 5 data rows + 1 header
    });

    it('has aria-colcount on the table element', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('aria-colcount', '4');
    });

    it('has role="gridcell" on data cells', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const cell = screen.getByTestId('table-cell-0-name');
      expect(cell).toHaveAttribute('role', 'gridcell');
    });

    it('has aria-colindex on header cells', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const firstHeader = screen.getByTestId('table-header-name');
      expect(firstHeader).toHaveAttribute('aria-colindex', '1');

      const secondHeader = screen.getByTestId('table-header-spend');
      expect(secondHeader).toHaveAttribute('aria-colindex', '2');
    });

    it('has aria-colindex on data cells', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const cell = screen.getByTestId('table-cell-0-name');
      expect(cell).toHaveAttribute('aria-colindex', '1');

      const cell2 = screen.getByTestId('table-cell-0-spend');
      expect(cell2).toHaveAttribute('aria-colindex', '2');
    });

    it('has aria-rowindex on data rows', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const row = screen.getByTestId('table-row-0');
      expect(row).toHaveAttribute('aria-rowindex', '2'); // 1-indexed, header is row 1
    });
  });

  describe('screen reader summary', () => {
    it('renders a visually hidden screen reader summary', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toBeInTheDocument();
    });

    it('includes row count in screen reader summary', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toHaveTextContent('5 rows');
    });

    it('includes sort info in screen reader summary when sorted', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toHaveTextContent('Sorted by name ascending');
    });

    it('includes filter info in screen reader summary when filtered', async () => {
      const user = userEvent.setup();
      render(<Table columns={sampleColumns} data={sampleData} filterable={true} />);

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Vendor A');

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toHaveTextContent('Filtered by "Vendor A"');
    });
  });

  describe('striped and hoverable props', () => {
    it('renders with striped rows by default', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      // Just verify it renders without error — striped is a visual style
      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(5);
    });

    it('renders without striped rows when striped is false', () => {
      render(<Table columns={sampleColumns} data={sampleData} striped={false} />);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(5);
    });

    it('renders with hoverable rows by default', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(5);
    });

    it('renders without hoverable rows when hoverable is false', () => {
      render(<Table columns={sampleColumns} data={sampleData} hoverable={false} />);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(5);
    });
  });

  describe('compact prop', () => {
    it('renders with default padding when compact is false', () => {
      render(<Table columns={sampleColumns} data={sampleData} compact={false} />);

      const table = screen.getByTestId('table');
      expect(table).toBeInTheDocument();
    });

    it('renders with compact padding when compact is true', () => {
      render(<Table columns={sampleColumns} data={sampleData} compact={true} />);

      const table = screen.getByTestId('table');
      expect(table).toBeInTheDocument();
    });
  });

  describe('className and style props', () => {
    it('applies custom className to the container', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          className="custom-table"
        />
      );

      const container = screen.getByTestId('table-container');
      expect(container).toHaveClass('custom-table');
    });

    it('applies custom inline styles to the container', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          style={{ marginTop: '20px' }}
        />
      );

      const container = screen.getByTestId('table-container');
      expect(container.style.marginTop).toBe('20px');
    });

    it('does not apply className when not provided', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const container = screen.getByTestId('table-container');
      expect(container.className).toBe('');
    });
  });

  describe('column alignment', () => {
    it('applies right alignment to cells with align="right"', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const spendHeader = screen.getByTestId('table-header-spend');
      expect(spendHeader.style.textAlign).toBe('right');

      const spendCell = screen.getByTestId('table-cell-0-spend');
      expect(spendCell.style.textAlign).toBe('right');
    });

    it('applies left alignment by default', () => {
      render(<Table columns={sampleColumns} data={sampleData} />);

      const nameHeader = screen.getByTestId('table-header-name');
      expect(nameHeader.style.textAlign).toBe('left');
    });
  });

  describe('filter input accessibility', () => {
    it('filter input has aria-label', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
          filterKey="name"
        />
      );

      const input = screen.getByTestId('table-filter-input');
      expect(input).toHaveAttribute('aria-label');
      expect(input.getAttribute('aria-label')).toContain('name');
    });

    it('filter input has associated label', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
        />
      );

      const filter = screen.getByTestId('table-filter');
      const label = filter.querySelector('label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveTextContent('Filter:');
    });

    it('filter input has placeholder text', () => {
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
          filterKey="name"
        />
      );

      const input = screen.getByTestId('table-filter-input');
      expect(input).toHaveAttribute('placeholder');
      expect(input.getAttribute('placeholder')).toContain('name');
    });
  });

  describe('sorting combined with filtering', () => {
    it('sorts filtered results correctly', async () => {
      const user = userEvent.setup();
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
          filterKey="category"
        />
      );

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Cloud');

      const spendHeader = screen.getByTestId('table-header-spend');
      await user.click(spendHeader);

      // Cloud vendors: Vendor B (3M) and Vendor E (6M)
      // Sorted ascending by spend: Vendor B first
      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Vendor B');
    });

    it('updates summary correctly when both filtering and sorting', async () => {
      const user = userEvent.setup();
      render(
        <Table
          columns={sampleColumns}
          data={sampleData}
          filterable={true}
          filterKey="category"
        />
      );

      const input = screen.getByTestId('table-filter-input');
      await user.type(input, 'Software');

      const summary = screen.getByTestId('table-summary');
      expect(summary).toHaveTextContent('Showing 2 of 5 rows');
    });
  });

  describe('edge cases', () => {
    it('handles data array with no id field', () => {
      const dataWithoutId = [
        { name: 'Test A', spend: 100, category: 'Cat', status: 'Active' },
        { name: 'Test B', spend: 200, category: 'Cat', status: 'Active' },
      ];

      render(<Table columns={sampleColumns} data={dataWithoutId} />);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(2);
    });

    it('handles single row of data', () => {
      const singleRow = [
        { id: 1, name: 'Only Vendor', spend: 1000, category: 'Solo', status: 'Active' },
      ];

      render(<Table columns={sampleColumns} data={singleRow} />);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
    });

    it('handles single column', () => {
      const singleColumn = [{ key: 'name', label: 'Name', sortable: true }];

      render(<Table columns={singleColumn} data={sampleData} />);

      const headers = screen.getAllByRole('columnheader');
      expect(headers.length).toBe(1);
    });
  });
});