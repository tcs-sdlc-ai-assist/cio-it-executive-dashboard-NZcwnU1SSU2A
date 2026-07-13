import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import VendorSpendWidget from './VendorSpendWidget';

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

const createMockStore = (vendorState = {}) => {
  const defaultVendorState = {
    data: null,
    totalSpend: 0,
    totalContractValue: 0,
    totalVariance: 0,
    totalSpendVariancePct: 0,
    totalUtilizationPct: 0,
    vendorCount: 0,
    overContractCount: 0,
    underContractCount: 0,
    riskSummary: {
      High: 0,
      Medium: 0,
      Low: 0,
    },
    byCategory: [],
    vendors: [],
    sortBy: 'annual_spend',
    sortOrder: 'DESC',
    filterName: '',
    filterCategory: '',
    loading: false,
    error: null,
    ...vendorState,
  };

  return configureStore({
    reducer: {
      scorecard: (state = { loading: false, error: null }) => state,
      financial: (state = { loading: false, error: null }) => state,
      license: (state = { loading: false, error: null }) => state,
      vendor: (state = defaultVendorState) => state,
      supplier: (state = { loading: false, error: null, trendsLoading: false, trendsError: null, savingsLoading: false, savingsError: null }) => state,
      transformation: (state = { midTermLoading: false, midTermError: null, programsLoading: false, programsError: null, budgetLoading: false, budgetError: null }) => state,
      manpower: (state = { loading: false, error: null }) => state,
    },
    preloadedState: {
      vendor: defaultVendorState,
    },
  });
};

const mockVendors = [
  {
    id: 1,
    name: 'Microsoft',
    annual_spend: 8500000,
    contract_value: 9000000,
    spend_variance: -500000,
    spend_variance_pct: 5.56,
    utilization_pct: 94.44,
    spend_share_pct: 21.47,
    dependency_risk: 'High',
    category: 'Software',
    over_contract: false,
  },
  {
    id: 2,
    name: 'SAP',
    annual_spend: 6200000,
    contract_value: 6500000,
    spend_variance: -300000,
    spend_variance_pct: 4.62,
    utilization_pct: 95.38,
    spend_share_pct: 15.66,
    dependency_risk: 'High',
    category: 'ERP',
    over_contract: false,
  },
  {
    id: 3,
    name: 'Oracle',
    annual_spend: 4100000,
    contract_value: 4000000,
    spend_variance: 100000,
    spend_variance_pct: -2.5,
    utilization_pct: 102.5,
    spend_share_pct: 10.35,
    dependency_risk: 'Medium',
    category: 'Database',
    over_contract: true,
  },
  {
    id: 4,
    name: 'Salesforce',
    annual_spend: 3200000,
    contract_value: 3000000,
    spend_variance: 200000,
    spend_variance_pct: -6.67,
    utilization_pct: 106.67,
    spend_share_pct: 8.08,
    dependency_risk: 'Medium',
    category: 'CRM',
    over_contract: true,
  },
  {
    id: 5,
    name: 'AWS',
    annual_spend: 2800000,
    contract_value: 3200000,
    spend_variance: -400000,
    spend_variance_pct: 12.5,
    utilization_pct: 87.5,
    spend_share_pct: 7.07,
    dependency_risk: 'High',
    category: 'Cloud',
    over_contract: false,
  },
  {
    id: 6,
    name: 'Accenture',
    annual_spend: 5500000,
    contract_value: 5800000,
    spend_variance: -300000,
    spend_variance_pct: 5.17,
    utilization_pct: 94.83,
    spend_share_pct: 13.89,
    dependency_risk: 'Medium',
    category: 'Consulting',
    over_contract: false,
  },
  {
    id: 7,
    name: 'Cisco',
    annual_spend: 2200000,
    contract_value: 2400000,
    spend_variance: -200000,
    spend_variance_pct: 8.33,
    utilization_pct: 91.67,
    spend_share_pct: 5.56,
    dependency_risk: 'Medium',
    category: 'Networking',
    over_contract: false,
  },
  {
    id: 8,
    name: 'ServiceNow',
    annual_spend: 1800000,
    contract_value: 1900000,
    spend_variance: -100000,
    spend_variance_pct: 5.26,
    utilization_pct: 94.74,
    spend_share_pct: 4.55,
    dependency_risk: 'Low',
    category: 'ITSM',
    over_contract: false,
  },
  {
    id: 9,
    name: 'Deloitte',
    annual_spend: 3100000,
    contract_value: 3000000,
    spend_variance: 100000,
    spend_variance_pct: -3.33,
    utilization_pct: 103.33,
    spend_share_pct: 7.83,
    dependency_risk: 'Low',
    category: 'Consulting',
    over_contract: true,
  },
  {
    id: 10,
    name: 'IBM',
    annual_spend: 2600000,
    contract_value: 2500000,
    spend_variance: 100000,
    spend_variance_pct: -4.0,
    utilization_pct: 104.0,
    spend_share_pct: 6.57,
    dependency_risk: 'Medium',
    category: 'Infrastructure',
    over_contract: true,
  },
];

const mockByCategory = [
  { category: 'Software', total_spend: 8500000, total_contract_value: 9000000, vendor_count: 1 },
  { category: 'ERP', total_spend: 6200000, total_contract_value: 6500000, vendor_count: 1 },
  { category: 'Database', total_spend: 4100000, total_contract_value: 4000000, vendor_count: 1 },
  { category: 'CRM', total_spend: 3200000, total_contract_value: 3000000, vendor_count: 1 },
  { category: 'Cloud', total_spend: 2800000, total_contract_value: 3200000, vendor_count: 1 },
  { category: 'Consulting', total_spend: 8600000, total_contract_value: 8800000, vendor_count: 2 },
  { category: 'Networking', total_spend: 2200000, total_contract_value: 2400000, vendor_count: 1 },
  { category: 'ITSM', total_spend: 1800000, total_contract_value: 1900000, vendor_count: 1 },
  { category: 'Infrastructure', total_spend: 2600000, total_contract_value: 2500000, vendor_count: 1 },
];

const fullVendorState = {
  vendors: mockVendors,
  totalSpend: 40000000,
  totalContractValue: 41300000,
  totalVariance: -1300000,
  totalSpendVariancePct: 3.15,
  totalUtilizationPct: 96.85,
  vendorCount: 10,
  overContractCount: 4,
  underContractCount: 6,
  riskSummary: { High: 3, Medium: 4, Low: 2 },
  byCategory: mockByCategory,
  loading: false,
  error: null,
};

const renderWithStore = (store) => {
  return render(
    <Provider store={store}>
      <VendorSpendWidget />
    </Provider>
  );
};

describe('VendorSpendWidget', () => {
  describe('loading state', () => {
    it('renders loading spinner when data is loading', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      const widget = screen.getByTestId('vendor-spend-widget');
      expect(widget).toBeInTheDocument();

      const spinner = screen.getByTestId('loading-spinner-container');
      expect(spinner).toBeInTheDocument();
    });

    it('displays loading label text', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      expect(screen.getByText('Loading vendor data...')).toBeInTheDocument();
    });

    it('renders section header while loading', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      expect(screen.getByText('Vendor Spend')).toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('renders error message when there is an error', () => {
      const store = createMockStore({ error: 'Network error occurred' });
      renderWithStore(store);

      const widget = screen.getByTestId('vendor-spend-widget');
      expect(widget).toBeInTheDocument();

      const errorContainer = screen.getByTestId('error-message-container');
      expect(errorContainer).toBeInTheDocument();
    });

    it('displays the error message text', () => {
      const store = createMockStore({ error: 'Failed to fetch vendor data' });
      renderWithStore(store);

      expect(screen.getByText('Failed to fetch vendor data')).toBeInTheDocument();
    });

    it('renders a retry button on error', () => {
      const store = createMockStore({ error: 'Network error' });
      renderWithStore(store);

      const retryButton = screen.getByTestId('error-message-retry-button');
      expect(retryButton).toBeInTheDocument();
    });

    it('renders section header on error', () => {
      const store = createMockStore({ error: 'Some error' });
      renderWithStore(store);

      expect(screen.getByText('Vendor Spend')).toBeInTheDocument();
    });

    it('displays default error message when error is not a string', () => {
      const store = createMockStore({ error: true });
      renderWithStore(store);

      expect(screen.getByText('Failed to load vendor data. Please try again.')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('renders empty state when vendors array is empty', () => {
      const store = createMockStore({
        vendors: [],
        vendorCount: 0,
      });
      renderWithStore(store);

      const emptyState = screen.getByTestId('vendor-table-empty');
      expect(emptyState).toBeInTheDocument();
      expect(emptyState).toHaveTextContent('No vendor data available.');
    });
  });

  describe('rendering with data', () => {
    it('renders the widget container', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const widget = screen.getByTestId('vendor-spend-widget');
      expect(widget).toBeInTheDocument();
    });

    it('renders the section header with correct title', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Vendor Spend')).toBeInTheDocument();
    });

    it('renders the section subtitle', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Top vendor spend analysis, contract values, and dependency risk')).toBeInTheDocument();
    });

    it('renders metric cards', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      expect(metricCards.length).toBe(4);
    });

    it('renders Total Vendor Spend metric card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Total Vendor Spend')).toBeInTheDocument();
    });

    it('renders Total Contract Value metric card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Total Contract Value')).toBeInTheDocument();
    });

    it('renders Total Variance metric card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Total Variance')).toBeInTheDocument();
    });

    it('renders Utilization Rate metric card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Utilization Rate')).toBeInTheDocument();
    });
  });

  describe('summary section', () => {
    it('renders the vendor summary when vendorCount > 0', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toBeInTheDocument();
    });

    it('displays correct vendor count', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('Vendors');
      expect(summary).toHaveTextContent('10');
    });

    it('displays over contract count', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('Over Contract');
      expect(summary).toHaveTextContent('4');
    });

    it('displays under contract count', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('Under Contract');
      expect(summary).toHaveTextContent('6');
    });

    it('displays risk summary counts', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('High Risk');
      expect(summary).toHaveTextContent('3');
      expect(summary).toHaveTextContent('Medium Risk');
      expect(summary).toHaveTextContent('4');
      expect(summary).toHaveTextContent('Low Risk');
      expect(summary).toHaveTextContent('2');
    });

    it('does not render summary when vendorCount is 0', () => {
      const store = createMockStore({
        vendors: [],
        vendorCount: 0,
      });
      renderWithStore(store);

      const summary = screen.queryByTestId('vendor-summary');
      expect(summary).not.toBeInTheDocument();
    });
  });

  describe('vendor table rendering', () => {
    it('renders the vendor spend breakdown table', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const table = screen.getByTestId('table');
      expect(table).toBeInTheDocument();
    });

    it('renders all column headers', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByTestId('table-header-name')).toHaveTextContent('Vendor Name');
      expect(screen.getByTestId('table-header-annual_spend')).toHaveTextContent('Annual Spend');
      expect(screen.getByTestId('table-header-contract_value')).toHaveTextContent('Contract Value');
      expect(screen.getByTestId('table-header-spend_variance')).toHaveTextContent('Spend Variance');
      expect(screen.getByTestId('table-header-spend_variance_pct')).toHaveTextContent('Variance %');
      expect(screen.getByTestId('table-header-utilization_pct')).toHaveTextContent('Utilization');
      expect(screen.getByTestId('table-header-dependency_risk')).toHaveTextContent('Dependency Risk');
      expect(screen.getByTestId('table-header-category')).toHaveTextContent('Category');
    });

    it('renders all vendor rows', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      for (let i = 0; i < mockVendors.length; i++) {
        const row = screen.getByTestId(`table-row-${i}`);
        expect(row).toBeInTheDocument();
      }
    });

    it('renders vendor names in the table', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      for (const vendor of mockVendors) {
        const nameCell = screen.getByTestId(`table-cell-${mockVendors.indexOf(vendor)}-name`);
        expect(nameCell).toHaveTextContent(vendor.name);
      }
    });

    it('renders category values in the table', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const firstCategoryCell = screen.getByTestId('table-cell-0-category');
      expect(firstCategoryCell).toHaveTextContent('Software');
    });

    it('renders summary text showing row count', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('table-summary');
      expect(summary).toBeInTheDocument();
      expect(summary).toHaveTextContent('Showing 10 of 10 rows');
    });
  });

  describe('table sorting', () => {
    it('sorts by vendor name ascending on click', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('Accenture');
    });

    it('sorts by vendor name descending on second click', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'descending');

      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('ServiceNow');
    });

    it('clears sort on third click', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      await user.click(nameHeader);
      await user.click(nameHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
    });

    it('sorts by category ascending on click', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const categoryHeader = screen.getByTestId('table-header-category');
      await user.click(categoryHeader);

      expect(categoryHeader).toHaveAttribute('aria-sort', 'ascending');

      const firstRow = screen.getByTestId('table-cell-0-category');
      expect(firstRow).toHaveTextContent('Cloud');
    });

    it('switches sort column when clicking a different header', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);
      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

      const categoryHeader = screen.getByTestId('table-header-category');
      await user.click(categoryHeader);

      expect(nameHeader).toHaveAttribute('aria-sort', 'none');
      expect(categoryHeader).toHaveAttribute('aria-sort', 'ascending');
    });
  });

  describe('table filtering', () => {
    it('renders filter input', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      expect(filterInput).toBeInTheDocument();
    });

    it('filters vendors by name', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'Microsoft');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
      expect(screen.getByTestId('table-cell-0-name')).toHaveTextContent('Microsoft');
    });

    it('filters vendors case-insensitively', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'microsoft');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
      expect(screen.getByTestId('table-cell-0-name')).toHaveTextContent('Microsoft');
    });

    it('shows empty state when filter matches nothing', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'NonExistentVendor');

      const emptyCell = screen.getByTestId('table-empty');
      expect(emptyCell).toBeInTheDocument();
    });

    it('shows result count when filter is active', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'SAP');

      expect(screen.getByText('1 result')).toBeInTheDocument();
    });

    it('updates summary text when filtering', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'Oracle');

      const summary = screen.getByTestId('table-summary');
      expect(summary).toHaveTextContent('Showing 1 of 10 rows');
    });

    it('shows all rows when filter is cleared', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'Microsoft');

      let rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);

      await user.clear(filterInput);

      rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(10);
    });

    it('filters partially matching vendor names', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'Acc');

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
      expect(screen.getByTestId('table-cell-0-name')).toHaveTextContent('Accenture');
    });
  });

  describe('RAG dependency risk display', () => {
    it('renders RAG indicators for dependency risk in the table', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status');
      expect(ragIndicators.length).toBeGreaterThanOrEqual(1);
    });

    it('renders Red RAG indicator for High dependency risk vendors', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'red'
      );
      // High risk vendors: Microsoft, SAP, AWS = 3
      expect(ragIndicators.length).toBeGreaterThanOrEqual(3);
    });

    it('renders Amber RAG indicator for Medium dependency risk vendors', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'amber'
      );
      // Medium risk vendors: Oracle, Salesforce, Accenture, Cisco, IBM = 5 (but some may be in metric cards too)
      expect(ragIndicators.length).toBeGreaterThanOrEqual(4);
    });

    it('renders Green RAG indicator for Low dependency risk vendors', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'green'
      );
      // Low risk vendors: ServiceNow, Deloitte = 2
      expect(ragIndicators.length).toBeGreaterThanOrEqual(2);
    });

    it('renders dependency risk labels in the table', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      // Check that the dependency risk cell for Microsoft (High) contains the label
      const riskCell = screen.getByTestId('table-cell-0-dependency_risk');
      expect(riskCell).toHaveTextContent('High');
    });
  });

  describe('charts rendering', () => {
    it('renders the Top 10 Vendor Spend chart card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Top 10 Vendor Spend')).toBeInTheDocument();
    });

    it('renders the Spend by Category chart card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Spend by Category')).toBeInTheDocument();
    });

    it('renders chart SVG elements', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const chartSvgs = screen.getAllByTestId('chart-svg');
      expect(chartSvgs.length).toBeGreaterThanOrEqual(2);
    });

    it('renders category details below the donut chart', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const categoryDetails = screen.getByTestId('vendor-category-details');
      expect(categoryDetails).toBeInTheDocument();
    });

    it('renders category names in the category details', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const categoryDetails = screen.getByTestId('vendor-category-details');
      expect(categoryDetails).toHaveTextContent('Software');
      expect(categoryDetails).toHaveTextContent('ERP');
      expect(categoryDetails).toHaveTextContent('Cloud');
      expect(categoryDetails).toHaveTextContent('Consulting');
    });
  });

  describe('accessibility', () => {
    it('renders the section with correct aria-label', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const section = screen.getByTestId('vendor-spend-widget');
      expect(section).toHaveAttribute('aria-label', 'Vendor Spend');
    });

    it('renders the section with correct id for navigation', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const section = screen.getByTestId('vendor-spend-widget');
      expect(section).toHaveAttribute('id', 'vendors');
    });

    it('renders summary region with aria-label', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveAttribute('aria-label', 'Vendor spend summary');
    });

    it('renders metric cards with aria-label', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      for (const card of metricCards) {
        expect(card).toHaveAttribute('aria-label');
        const ariaLabel = card.getAttribute('aria-label');
        expect(ariaLabel.length).toBeGreaterThan(0);
      }
    });

    it('renders table with role="grid"', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('role', 'grid');
    });

    it('renders table with aria-label', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const table = screen.getByTestId('table');
      expect(table).toHaveAttribute('aria-label', 'Vendor spend breakdown by vendor name');
    });
  });

  describe('grid layout', () => {
    it('renders layout grids for metrics', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const grids = screen.getAllByTestId('layout-grid');
      expect(grids.length).toBeGreaterThanOrEqual(1);
    });

    it('renders grid items for metric cards', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const gridItems = screen.getAllByTestId('layout-grid-item');
      expect(gridItems.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe('Redux integration', () => {
    it('reads vendors from the Redux store', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      for (const vendor of mockVendors) {
        const idx = mockVendors.indexOf(vendor);
        const nameCell = screen.getByTestId(`table-cell-${idx}-name`);
        expect(nameCell).toHaveTextContent(vendor.name);
      }
    });

    it('reads loading state from the Redux store', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      expect(screen.getByTestId('loading-spinner-container')).toBeInTheDocument();
      expect(screen.queryAllByTestId('metric-card-container').length).toBe(0);
    });

    it('reads error state from the Redux store', () => {
      const store = createMockStore({ error: 'API Error' });
      renderWithStore(store);

      expect(screen.getByTestId('error-message-container')).toBeInTheDocument();
      expect(screen.queryAllByTestId('metric-card-container').length).toBe(0);
    });

    it('reads totalSpend from the Redux store', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('Total Spend');
    });

    it('reads riskSummary from the Redux store', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const summary = screen.getByTestId('vendor-summary');
      expect(summary).toHaveTextContent('High Risk');
      expect(summary).toHaveTextContent('Medium Risk');
      expect(summary).toHaveTextContent('Low Risk');
    });

    it('reads byCategory from the Redux store', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const categoryDetails = screen.getByTestId('vendor-category-details');
      expect(categoryDetails).toBeInTheDocument();
    });
  });

  describe('section header icon', () => {
    it('renders the section header icon', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const icon = screen.getByTestId('section-header-icon');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveTextContent('🏢');
    });
  });

  describe('sorting combined with filtering', () => {
    it('sorts filtered results correctly', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'S');

      // Should match SAP, Salesforce, ServiceNow
      const nameHeader = screen.getByTestId('table-header-name');
      await user.click(nameHeader);

      const firstRow = screen.getByTestId('table-cell-0-name');
      expect(firstRow).toHaveTextContent('SAP');
    });

    it('updates summary correctly when both filtering and sorting', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const filterInput = screen.getByTestId('table-filter-input');
      await user.type(filterInput, 'S');

      const summary = screen.getByTestId('table-summary');
      expect(summary).toHaveTextContent('Showing 3 of 10 rows');
    });
  });

  describe('table keyboard navigation', () => {
    it('sorts on Enter key press on sortable header', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      nameHeader.focus();
      await user.keyboard('{Enter}');

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });

    it('sorts on Space key press on sortable header', async () => {
      const user = userEvent.setup();
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const nameHeader = screen.getByTestId('table-header-name');
      nameHeader.focus();
      await user.keyboard(' ');

      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });
  });

  describe('custom render functions in table', () => {
    it('renders formatted currency values for annual spend', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const spendCell = screen.getByTestId('table-cell-0-annual_spend');
      // Microsoft annual_spend is 8500000, should be formatted as currency
      expect(spendCell.textContent).toContain('$');
    });

    it('renders formatted currency values for contract value', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const contractCell = screen.getByTestId('table-cell-0-contract_value');
      expect(contractCell.textContent).toContain('$');
    });

    it('renders formatted percentage for utilization', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const utilizationCell = screen.getByTestId('table-cell-0-utilization_pct');
      expect(utilizationCell.textContent).toContain('%');
    });

    it('renders formatted variance with color coding', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const varianceCell = screen.getByTestId('table-cell-0-spend_variance');
      expect(varianceCell.textContent).toContain('$');
    });
  });

  describe('card components', () => {
    it('renders the Vendor Spend Breakdown card', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      expect(screen.getByText('Vendor Spend Breakdown')).toBeInTheDocument();
    });

    it('renders card containers', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const cards = screen.getAllByTestId('card-container');
      expect(cards.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('single vendor rendering', () => {
    it('renders correctly with a single vendor', () => {
      const singleVendor = [mockVendors[0]];
      const store = createMockStore({
        vendors: singleVendor,
        vendorCount: 1,
        totalSpend: 8500000,
        totalContractValue: 9000000,
        totalVariance: -500000,
        totalSpendVariancePct: 5.56,
        totalUtilizationPct: 94.44,
        overContractCount: 0,
        underContractCount: 1,
        riskSummary: { High: 1, Medium: 0, Low: 0 },
        byCategory: [{ category: 'Software', total_spend: 8500000, total_contract_value: 9000000, vendor_count: 1 }],
      });
      renderWithStore(store);

      const rows = screen.getAllByTestId(/^table-row-/);
      expect(rows.length).toBe(1);
      expect(screen.getByTestId('table-cell-0-name')).toHaveTextContent('Microsoft');
    });
  });

  describe('screen reader summary', () => {
    it('renders a visually hidden screen reader summary', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toBeInTheDocument();
    });

    it('includes row count in screen reader summary', () => {
      const store = createMockStore(fullVendorState);
      renderWithStore(store);

      const srSummary = screen.getByTestId('table-sr-summary');
      expect(srSummary).toHaveTextContent('10 rows');
    });
  });
});