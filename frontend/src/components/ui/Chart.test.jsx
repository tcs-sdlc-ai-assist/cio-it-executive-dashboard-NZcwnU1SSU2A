import React from 'react';
import { render, screen } from '@testing-library/react';
import Chart from './Chart';

// Mock ResizeObserver
class ResizeObserverMock {
  constructor(callback) {
    this.callback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = window.ResizeObserver || ResizeObserverMock;

describe('Chart', () => {
  const barData = [
    { label: 'Infrastructure', value: 12500000 },
    { label: 'Applications', value: 8200000 },
    { label: 'Security', value: 4500000 },
  ];

  const donutData = [
    { label: 'Microsoft', value: 8500000, name: 'Microsoft' },
    { label: 'SAP', value: 6200000, name: 'SAP' },
    { label: 'Oracle', value: 4100000, name: 'Oracle' },
  ];

  const lineData = [
    { label: '2024-01', value: 350000, month: '2024-01' },
    { label: '2024-02', value: 380000, month: '2024-02' },
    { label: '2024-03', value: 320000, month: '2024-03' },
    { label: '2024-04', value: 400000, month: '2024-04' },
  ];

  const groupedBarData = [
    { label: 'Infrastructure', budget: 12500000, actuals: 11800000 },
    { label: 'Applications', budget: 8200000, actuals: 8500000 },
    { label: 'Security', budget: 4500000, actuals: 4200000 },
  ];

  const stackedBarData = [
    { label: 'FTE', Onshore: 18500000, Offshore: 4200000 },
    { label: 'Contractors', Onshore: 8200000, Offshore: 2800000 },
  ];

  describe('rendering for each chart type', () => {
    it('renders a bar chart', () => {
      render(<Chart type="bar" data={barData} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders a donut chart', () => {
      render(<Chart type="donut" data={donutData} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders a line chart', () => {
      render(<Chart type="line" data={lineData} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders a groupedBar chart', () => {
      render(<Chart type="groupedBar" data={groupedBarData} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders a stackedBar chart', () => {
      render(<Chart type="stackedBar" data={stackedBarData} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('ARIA labels', () => {
    it('has role="img" on the SVG element', () => {
      render(<Chart type="bar" data={barData} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('role', 'img');
    });

    it('applies default aria-label based on chart type and data length', () => {
      render(<Chart type="bar" data={barData} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('aria-label', 'bar chart with 3 data points');
    });

    it('applies custom aria-label when provided', () => {
      render(
        <Chart
          type="bar"
          data={barData}
          ariaLabel="IT Budget by Category bar chart"
        />
      );

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('aria-label', 'IT Budget by Category bar chart');
    });

    it('applies default aria-label for donut chart', () => {
      render(<Chart type="donut" data={donutData} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('aria-label', 'donut chart with 3 data points');
    });

    it('applies default aria-label for line chart', () => {
      render(<Chart type="line" data={lineData} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('aria-label', 'line chart with 4 data points');
    });

    it('includes a title element inside the SVG', () => {
      render(
        <Chart
          type="bar"
          data={barData}
          ariaLabel="Budget Overview"
        />
      );

      const svg = screen.getByTestId('chart-svg');
      const titleElement = svg.querySelector('title');
      expect(titleElement).toBeInTheDocument();
      expect(titleElement.textContent).toBe('Budget Overview');
    });
  });

  describe('responsive container', () => {
    it('renders with responsive width by default', () => {
      render(<Chart type="bar" data={barData} />);

      const container = screen.getByTestId('chart-container');
      expect(container.style.width).toBe('100%');
    });

    it('renders with fixed width when responsive is false', () => {
      render(<Chart type="bar" data={barData} width={500} responsive={false} />);

      const container = screen.getByTestId('chart-container');
      expect(container.style.width).toBe('500px');
    });

    it('applies custom width to SVG when responsive is false', () => {
      render(<Chart type="bar" data={barData} width={800} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('width', '800');
    });

    it('applies custom height to SVG', () => {
      render(<Chart type="bar" data={barData} height={350} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('height', '350');
    });

    it('uses default width and height when not specified', () => {
      render(<Chart type="bar" data={barData} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('width', '600');
      expect(svg).toHaveAttribute('height', '400');
    });
  });

  describe('screen-reader data table fallback', () => {
    it('renders a visually hidden data table for screen readers', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      expect(srTable).toBeInTheDocument();
    });

    it('renders a table element inside the sr-only container', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const table = srTable.querySelector('table');
      expect(table).toBeInTheDocument();
    });

    it('renders a caption with the chart aria-label', () => {
      render(
        <Chart
          type="bar"
          data={barData}
          ariaLabel="Budget by Category"
        />
      );

      const srTable = screen.getByTestId('chart-sr-table');
      const caption = srTable.querySelector('caption');
      expect(caption).toBeInTheDocument();
      expect(caption.textContent).toBe('Budget by Category');
    });

    it('renders table headers for bar chart', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const headers = srTable.querySelectorAll('th');
      expect(headers.length).toBe(2);
      expect(headers[0].textContent).toBe('Label');
      expect(headers[1].textContent).toBe('Value');
    });

    it('renders table rows matching data length for bar chart', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      expect(rows.length).toBe(3);
    });

    it('renders correct data in table rows for bar chart', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      const firstRowCells = rows[0].querySelectorAll('td');
      expect(firstRowCells[0].textContent).toBe('Infrastructure');
    });

    it('renders table headers for donut chart', () => {
      render(<Chart type="donut" data={donutData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const headers = srTable.querySelectorAll('th');
      expect(headers.length).toBe(2);
      expect(headers[0].textContent).toBe('Label');
      expect(headers[1].textContent).toBe('Value');
    });

    it('renders table rows matching data length for donut chart', () => {
      render(<Chart type="donut" data={donutData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      expect(rows.length).toBe(3);
    });

    it('renders table headers for line chart', () => {
      render(<Chart type="line" data={lineData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const headers = srTable.querySelectorAll('th');
      expect(headers.length).toBe(2);
      expect(headers[0].textContent).toBe('Label');
      expect(headers[1].textContent).toBe('Value');
    });

    it('renders table rows matching data length for line chart', () => {
      render(<Chart type="line" data={lineData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      expect(rows.length).toBe(4);
    });

    it('renders table headers for groupedBar chart with data keys', () => {
      render(<Chart type="groupedBar" data={groupedBarData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const headers = srTable.querySelectorAll('th');
      expect(headers.length).toBe(3);
      expect(headers[0].textContent).toBe('Category');
      expect(headers[1].textContent).toBe('budget');
      expect(headers[2].textContent).toBe('actuals');
    });

    it('renders table rows matching data length for groupedBar chart', () => {
      render(<Chart type="groupedBar" data={groupedBarData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      expect(rows.length).toBe(3);
    });

    it('renders table headers for stackedBar chart with data keys', () => {
      render(<Chart type="stackedBar" data={stackedBarData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const headers = srTable.querySelectorAll('th');
      expect(headers.length).toBe(3);
      expect(headers[0].textContent).toBe('Category');
      expect(headers[1].textContent).toBe('Onshore');
      expect(headers[2].textContent).toBe('Offshore');
    });

    it('sr-only container is visually hidden', () => {
      render(<Chart type="bar" data={barData} />);

      const srTable = screen.getByTestId('chart-sr-table');
      expect(srTable.style.position).toBe('absolute');
      expect(srTable.style.width).toBe('1px');
      expect(srTable.style.height).toBe('1px');
      expect(srTable.style.overflow).toBe('hidden');
    });
  });

  describe('empty data handling', () => {
    it('renders without errors when data is an empty array', () => {
      render(<Chart type="bar" data={[]} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders a no data row in the sr table when data is empty', () => {
      render(<Chart type="bar" data={[]} />);

      const srTable = screen.getByTestId('chart-sr-table');
      const rows = srTable.querySelectorAll('tbody tr');
      expect(rows.length).toBe(1);
      expect(rows[0].textContent).toContain('No data available');
    });

    it('renders default aria-label with 0 data points for empty data', () => {
      render(<Chart type="bar" data={[]} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg).toHaveAttribute('aria-label', 'bar chart with 0 data points');
    });
  });

  describe('xLabel prop', () => {
    it('renders xLabel text when provided', () => {
      render(<Chart type="bar" data={barData} xLabel="Categories" />);

      const container = screen.getByTestId('chart-container');
      expect(container.textContent).toContain('Categories');
    });

    it('does not render xLabel when not provided', () => {
      const { container } = render(<Chart type="bar" data={barData} />);

      const xLabelDivs = container.querySelectorAll('[aria-hidden="true"]');
      const xLabelDiv = Array.from(xLabelDivs).find(
        (el) => el.style && el.style.textAlign === 'center'
      );
      expect(xLabelDiv).toBeUndefined();
    });
  });

  describe('custom colors', () => {
    it('accepts custom colors array without errors', () => {
      render(
        <Chart
          type="bar"
          data={barData}
          colors={['#FF0000', '#00FF00', '#0000FF']}
        />
      );

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();
    });

    it('renders without errors when colors is undefined', () => {
      render(<Chart type="bar" data={barData} colors={undefined} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();
    });

    it('renders without errors when colors is an empty array', () => {
      render(<Chart type="bar" data={barData} colors={[]} />);

      const container = screen.getByTestId('chart-container');
      expect(container).toBeInTheDocument();
    });
  });

  describe('className and style props', () => {
    it('applies custom className to the container', () => {
      render(<Chart type="bar" data={barData} className="custom-chart" />);

      const container = screen.getByTestId('chart-container');
      expect(container).toHaveClass('custom-chart');
    });

    it('applies custom inline styles to the container', () => {
      render(
        <Chart type="bar" data={barData} style={{ marginTop: '20px' }} />
      );

      const container = screen.getByTestId('chart-container');
      expect(container.style.marginTop).toBe('20px');
    });

    it('does not apply className when not provided', () => {
      render(<Chart type="bar" data={barData} />);

      const container = screen.getByTestId('chart-container');
      expect(container.className).toBe('');
    });
  });

  describe('SVG rendering', () => {
    it('renders SVG with display block and max-width 100%', () => {
      render(<Chart type="bar" data={barData} />);

      const svg = screen.getByTestId('chart-svg');
      expect(svg.style.display).toBe('block');
      expect(svg.style.maxWidth).toBe('100%');
    });

    it('renders bar chart SVG elements for non-empty data', () => {
      render(<Chart type="bar" data={barData} width={600} height={400} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const rects = svg.querySelectorAll('rect.bar');
      expect(rects.length).toBe(3);
    });

    it('renders donut chart SVG arc paths for non-empty data', () => {
      render(<Chart type="donut" data={donutData} width={400} height={400} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const paths = svg.querySelectorAll('.arc path');
      expect(paths.length).toBe(3);
    });

    it('renders line chart SVG path for non-empty data', () => {
      render(<Chart type="line" data={lineData} width={600} height={400} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const paths = svg.querySelectorAll('path[fill="none"]');
      expect(paths.length).toBeGreaterThanOrEqual(1);
    });

    it('renders line chart dots for each data point', () => {
      render(<Chart type="line" data={lineData} width={600} height={400} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const dots = svg.querySelectorAll('circle.dot');
      expect(dots.length).toBe(4);
    });
  });

  describe('data with different field names', () => {
    it('handles data with name field instead of label for bar chart', () => {
      const data = [
        { name: 'Item A', value: 100 },
        { name: 'Item B', value: 200 },
      ];

      render(<Chart type="bar" data={data} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const rects = svg.querySelectorAll('rect.bar');
      expect(rects.length).toBe(2);
    });

    it('handles data with cost field instead of value for bar chart', () => {
      const data = [
        { label: 'Item A', cost: 100 },
        { label: 'Item B', cost: 200 },
      ];

      render(<Chart type="bar" data={data} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const rects = svg.querySelectorAll('rect.bar');
      expect(rects.length).toBe(2);
    });

    it('handles data with spend field instead of value for donut chart', () => {
      const data = [
        { label: 'Vendor A', spend: 5000 },
        { label: 'Vendor B', spend: 3000 },
      ];

      render(<Chart type="donut" data={data} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const paths = svg.querySelectorAll('.arc path');
      expect(paths.length).toBe(2);
    });

    it('handles data with amount field for line chart', () => {
      const data = [
        { label: 'Jan', amount: 100 },
        { label: 'Feb', amount: 200 },
        { label: 'Mar', amount: 150 },
      ];

      render(<Chart type="line" data={data} responsive={false} />);

      const svg = screen.getByTestId('chart-svg');
      const dots = svg.querySelectorAll('circle.dot');
      expect(dots.length).toBe(3);
    });
  });
});