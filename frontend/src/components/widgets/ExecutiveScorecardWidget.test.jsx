import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import ExecutiveScorecardWidget from './ExecutiveScorecardWidget';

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

const createMockStore = (scorecardState = {}) => {
  const defaultScorecardState = {
    data: null,
    metrics: [],
    totalMetrics: 0,
    onTargetCount: 0,
    offTargetCount: 0,
    ragSummary: {
      Green: 0,
      Amber: 0,
      Red: 0,
    },
    trendSummary: {
      improving: 0,
      stable: 0,
      declining: 0,
    },
    loading: false,
    error: null,
    ...scorecardState,
  };

  return configureStore({
    reducer: {
      scorecard: (state = defaultScorecardState) => state,
      financial: (state = { loading: false, error: null }) => state,
      license: (state = { loading: false, error: null }) => state,
      vendor: (state = { loading: false, error: null }) => state,
      supplier: (state = { loading: false, error: null, trendsLoading: false, trendsError: null, savingsLoading: false, savingsError: null }) => state,
      transformation: (state = { midTermLoading: false, midTermError: null, programsLoading: false, programsError: null, budgetLoading: false, budgetError: null }) => state,
      manpower: (state = { loading: false, error: null }) => state,
    },
    preloadedState: {
      scorecard: defaultScorecardState,
    },
  });
};

const mockMetrics = [
  {
    id: 1,
    metric_name: 'System Uptime',
    value: 99.7,
    target: 99.9,
    rag_status: 'Amber',
    computed_rag_status: 'Amber',
    trend: 'stable',
    description: 'Overall system availability across production environments',
    variance: -0.2,
    variance_pct: -0.2,
    on_target: false,
  },
  {
    id: 2,
    metric_name: 'Incident Resolution Time',
    value: 2.3,
    target: 4.0,
    rag_status: 'Green',
    computed_rag_status: 'Green',
    trend: 'improving',
    description: 'Average time to resolve P1/P2 incidents in hours',
    variance: -1.7,
    variance_pct: -42.5,
    on_target: true,
  },
  {
    id: 3,
    metric_name: 'Project Delivery On-Time',
    value: 72.0,
    target: 85.0,
    rag_status: 'Red',
    computed_rag_status: 'Red',
    trend: 'declining',
    description: 'Percentage of IT projects delivered on or before deadline',
    variance: -13.0,
    variance_pct: -15.29,
    on_target: false,
  },
  {
    id: 4,
    metric_name: 'IT Spend vs Budget',
    value: 98.2,
    target: 100.0,
    rag_status: 'Green',
    computed_rag_status: 'Green',
    trend: 'stable',
    description: 'Actual IT spend as percentage of approved budget',
    variance: -1.8,
    variance_pct: -1.8,
    on_target: false,
  },
  {
    id: 5,
    metric_name: 'Employee Satisfaction',
    value: 4.1,
    target: 4.5,
    rag_status: 'Amber',
    computed_rag_status: 'Amber',
    trend: 'improving',
    description: 'IT department employee satisfaction score out of 5',
    variance: -0.4,
    variance_pct: -8.89,
    on_target: false,
  },
  {
    id: 6,
    metric_name: 'Cybersecurity Score',
    value: 88.0,
    target: 95.0,
    rag_status: 'Amber',
    computed_rag_status: 'Amber',
    trend: 'improving',
    description: 'Composite cybersecurity posture score out of 100',
    variance: -7.0,
    variance_pct: -7.37,
    on_target: false,
  },
];

const renderWithStore = (store) => {
  return render(
    <Provider store={store}>
      <ExecutiveScorecardWidget />
    </Provider>
  );
};

describe('ExecutiveScorecardWidget', () => {
  describe('loading state', () => {
    it('renders loading spinner when data is loading', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      const widget = screen.getByTestId('executive-scorecard-widget');
      expect(widget).toBeInTheDocument();

      const spinner = screen.getByTestId('loading-spinner-container');
      expect(spinner).toBeInTheDocument();
    });

    it('displays loading label text', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      expect(screen.getByText('Loading scorecard data...')).toBeInTheDocument();
    });

    it('renders section header while loading', () => {
      const store = createMockStore({ loading: true });
      renderWithStore(store);

      expect(screen.getByText('Executive CIO Scorecard')).toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('renders error message when there is an error', () => {
      const store = createMockStore({ error: 'Network error occurred' });
      renderWithStore(store);

      const widget = screen.getByTestId('executive-scorecard-widget');
      expect(widget).toBeInTheDocument();

      const errorContainer = screen.getByTestId('error-message-container');
      expect(errorContainer).toBeInTheDocument();
    });

    it('displays the error message text', () => {
      const store = createMockStore({ error: 'Failed to fetch scorecard data' });
      renderWithStore(store);

      expect(screen.getByText('Failed to fetch scorecard data')).toBeInTheDocument();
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

      expect(screen.getByText('Executive CIO Scorecard')).toBeInTheDocument();
    });

    it('displays default error message when error is not a string', () => {
      const store = createMockStore({ error: true });
      renderWithStore(store);

      expect(screen.getByText('Failed to load scorecard data. Please try again.')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('renders empty state when metrics array is empty', () => {
      const store = createMockStore({
        metrics: [],
        totalMetrics: 0,
      });
      renderWithStore(store);

      const emptyState = screen.getByTestId('scorecard-empty');
      expect(emptyState).toBeInTheDocument();
      expect(emptyState).toHaveTextContent('No scorecard metrics available.');
    });
  });

  describe('rendering with data', () => {
    it('renders the widget container', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const widget = screen.getByTestId('executive-scorecard-widget');
      expect(widget).toBeInTheDocument();
    });

    it('renders the section header with correct title', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      expect(screen.getByText('Executive CIO Scorecard')).toBeInTheDocument();
    });

    it('renders the section subtitle', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      expect(screen.getByText('Key performance indicators across IT operations')).toBeInTheDocument();
    });

    it('renders all six metric cards', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      expect(metricCards.length).toBe(6);
    });

    it('renders each metric name as a label', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      expect(screen.getByText('System Uptime')).toBeInTheDocument();
      expect(screen.getByText('Incident Resolution Time')).toBeInTheDocument();
      expect(screen.getByText('Project Delivery On-Time')).toBeInTheDocument();
      expect(screen.getByText('IT Spend vs Budget')).toBeInTheDocument();
      expect(screen.getByText('Employee Satisfaction')).toBeInTheDocument();
      expect(screen.getByText('Cybersecurity Score')).toBeInTheDocument();
    });

    it('renders metric descriptions', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      expect(screen.getByText('Overall system availability across production environments')).toBeInTheDocument();
      expect(screen.getByText('Average time to resolve P1/P2 incidents in hours')).toBeInTheDocument();
      expect(screen.getByText('Percentage of IT projects delivered on or before deadline')).toBeInTheDocument();
    });
  });

  describe('summary section', () => {
    it('renders the scorecard summary when totalMetrics > 0', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toBeInTheDocument();
    });

    it('displays correct total metrics count', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toHaveTextContent('Total');
      expect(summary).toHaveTextContent('6');
    });

    it('displays correct on target count', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toHaveTextContent('On Target');
      expect(summary).toHaveTextContent('1');
    });

    it('displays correct off target count', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toHaveTextContent('Off Target');
      expect(summary).toHaveTextContent('5');
    });

    it('displays correct RAG summary counts', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toHaveTextContent('Green');
      expect(summary).toHaveTextContent('2');
      expect(summary).toHaveTextContent('Amber');
      expect(summary).toHaveTextContent('3');
      expect(summary).toHaveTextContent('Red');
      expect(summary).toHaveTextContent('1');
    });

    it('does not render summary when totalMetrics is 0', () => {
      const store = createMockStore({
        metrics: [],
        totalMetrics: 0,
        onTargetCount: 0,
        offTargetCount: 0,
        ragSummary: { Green: 0, Amber: 0, Red: 0 },
        trendSummary: { improving: 0, stable: 0, declining: 0 },
      });
      renderWithStore(store);

      const summary = screen.queryByTestId('scorecard-summary');
      expect(summary).not.toBeInTheDocument();
    });
  });

  describe('RAG indicators', () => {
    it('renders RAG status indicators for each metric card', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status');
      expect(ragIndicators.length).toBeGreaterThanOrEqual(6);
    });

    it('renders Green RAG indicators for green metrics', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const greenIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'green'
      );
      expect(greenIndicators.length).toBeGreaterThanOrEqual(2);
    });

    it('renders Amber RAG indicators for amber metrics', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const amberIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'amber'
      );
      expect(amberIndicators.length).toBeGreaterThanOrEqual(3);
    });

    it('renders Red RAG indicators for red metrics', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const redIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'red'
      );
      expect(redIndicators.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('trend indicators', () => {
    it('renders trend indicators for metrics with trends', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const trendElements = screen.getAllByTestId('metric-card-trend');
      expect(trendElements.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('target values', () => {
    it('renders target values for each metric', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const targetElements = screen.getAllByTestId('metric-card-target');
      expect(targetElements.length).toBe(6);
    });
  });

  describe('variance display', () => {
    it('renders variance information for each metric', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const varianceElements = screen.getAllByTestId('metric-card-variance');
      expect(varianceElements.length).toBe(6);
    });
  });

  describe('accessibility', () => {
    it('renders the section with correct aria-label', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const section = screen.getByTestId('executive-scorecard-widget');
      expect(section).toHaveAttribute('aria-label', 'Executive CIO Scorecard');
    });

    it('renders the section with correct id for navigation', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const section = screen.getByTestId('executive-scorecard-widget');
      expect(section).toHaveAttribute('id', 'scorecard');
    });

    it('renders metric cards with aria-label containing metric details', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      for (const card of metricCards) {
        expect(card).toHaveAttribute('aria-label');
        const ariaLabel = card.getAttribute('aria-label');
        expect(ariaLabel.length).toBeGreaterThan(0);
      }
    });

    it('renders summary region with aria-label', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toHaveAttribute('aria-label', 'Scorecard summary');
    });
  });

  describe('grid layout', () => {
    it('renders the layout grid for metrics', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const grid = screen.getByTestId('layout-grid');
      expect(grid).toBeInTheDocument();
    });

    it('renders grid items for each metric', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const gridItems = screen.getAllByTestId('layout-grid-item');
      expect(gridItems.length).toBe(6);
    });

    it('renders grid items with colSpan of 4', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const gridItems = screen.getAllByTestId('layout-grid-item');
      for (const item of gridItems) {
        expect(item).toHaveAttribute('data-col-span', '4');
      }
    });
  });

  describe('single metric rendering', () => {
    it('renders correctly with a single metric', () => {
      const singleMetric = [mockMetrics[0]];
      const store = createMockStore({
        metrics: singleMetric,
        totalMetrics: 1,
        onTargetCount: 0,
        offTargetCount: 1,
        ragSummary: { Green: 0, Amber: 1, Red: 0 },
        trendSummary: { improving: 0, stable: 1, declining: 0 },
      });
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      expect(metricCards.length).toBe(1);
      expect(screen.getByText('System Uptime')).toBeInTheDocument();
    });
  });

  describe('metric values', () => {
    it('renders metric values in the cards', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const valueElements = screen.getAllByTestId('metric-card-value');
      expect(valueElements.length).toBe(6);

      // Each value element should have content
      for (const valueEl of valueElements) {
        expect(valueEl.textContent.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Redux integration', () => {
    it('reads metrics from the Redux store', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      // Verify all metric names from the store are rendered
      for (const metric of mockMetrics) {
        expect(screen.getByText(metric.metric_name)).toBeInTheDocument();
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

    it('reads ragSummary from the Redux store', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const summary = screen.getByTestId('scorecard-summary');
      expect(summary).toBeInTheDocument();
    });

    it('reads trendSummary from the Redux store', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      // Widget renders without error, meaning trendSummary was read successfully
      const widget = screen.getByTestId('executive-scorecard-widget');
      expect(widget).toBeInTheDocument();
    });
  });

  describe('section header icon', () => {
    it('renders the section header icon', () => {
      const store = createMockStore({
        metrics: mockMetrics,
        totalMetrics: 6,
        onTargetCount: 1,
        offTargetCount: 5,
        ragSummary: { Green: 2, Amber: 3, Red: 1 },
        trendSummary: { improving: 3, stable: 2, declining: 1 },
      });
      renderWithStore(store);

      const icon = screen.getByTestId('section-header-icon');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveTextContent('📊');
    });
  });
});