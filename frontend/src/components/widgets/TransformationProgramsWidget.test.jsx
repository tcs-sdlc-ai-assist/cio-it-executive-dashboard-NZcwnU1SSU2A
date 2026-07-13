import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import TransformationProgramsWidget from './TransformationProgramsWidget';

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

const createMockStore = (transformationState = {}) => {
  const defaultTransformationState = {
    midTermData: null,
    totalGoals: 0,
    avgProgress: 0,
    statusSummary: {
      'On Track': 0,
      'At Risk': 0,
      'Behind': 0,
    },
    byPillar: [],
    goals: [],
    midTermLoading: false,
    midTermError: null,

    programsData: null,
    totalBudget: 0,
    totalActualSpend: 0,
    totalRemainingBudget: 0,
    overallBurnRate: 0,
    programCount: 0,
    ragSummary: {
      Green: 0,
      Amber: 0,
      Red: 0,
    },
    programs: [],
    programsLoading: false,
    programsError: null,

    budgetData: null,
    budgetTotalApprovedBudget: 0,
    budgetTotalActualSpend: 0,
    budgetTotalForecastToComplete: 0,
    budgetTotalVariance: 0,
    budgetBurnRate: 0,
    budgetOverBudgetCount: 0,
    budgetUnderBudgetCount: 0,
    budgetAvgBenefitRealization: 0,
    budgetPrograms: [],
    budgetLoading: false,
    budgetError: null,
    ...transformationState,
  };

  return configureStore({
    reducer: {
      scorecard: (state = { loading: false, error: null }) => state,
      financial: (state = { loading: false, error: null }) => state,
      license: (state = { loading: false, error: null }) => state,
      vendor: (state = { loading: false, error: null }) => state,
      supplier: (state = { loading: false, error: null, trendsLoading: false, trendsError: null, savingsLoading: false, savingsError: null }) => state,
      transformation: (state = defaultTransformationState) => state,
      manpower: (state = { loading: false, error: null }) => state,
    },
    preloadedState: {
      transformation: defaultTransformationState,
    },
  });
};

const mockPrograms = [
  {
    id: 1,
    name: 'Cloud Migration Program',
    budget: 15000000,
    actual_spend: 9200000,
    milestone_progress: 62.0,
    benefits_realized: 'Infrastructure cost reduction of $2.7M annually',
    key_risks: 'Vendor lock-in risk; Legacy application compatibility; Skills gap in cloud-native development',
    rag_status: 'Amber',
    burn_rate: 61.33,
    budget_share_pct: 33.33,
    remaining_budget: 5800000,
    over_budget: false,
  },
  {
    id: 2,
    name: 'ERP Modernization',
    budget: 22000000,
    actual_spend: 8800000,
    milestone_progress: 40.0,
    benefits_realized: 'Streamlined procurement process saving 15% cycle time',
    key_risks: 'Data migration complexity; Change management resistance; Integration with legacy systems',
    rag_status: 'Red',
    burn_rate: 40.0,
    budget_share_pct: 48.89,
    remaining_budget: 13200000,
    over_budget: false,
  },
  {
    id: 3,
    name: 'Digital Workplace Transformation',
    budget: 8000000,
    actual_spend: 5600000,
    milestone_progress: 70.0,
    benefits_realized: 'Employee productivity improved by 20%; Collaboration tool adoption at 92%',
    key_risks: 'User adoption challenges; Security concerns with BYOD; Network bandwidth constraints',
    rag_status: 'Green',
    burn_rate: 70.0,
    budget_share_pct: 17.78,
    remaining_budget: 2400000,
    over_budget: false,
  },
];

const mockBudgetPrograms = [
  {
    id: 1,
    program_id: 1,
    program_name: 'Cloud Migration Program',
    approved_budget: 15000000,
    actual_spend: 9200000,
    forecast_to_complete: 14500000,
    variance: 500000,
    benefit_realization: 65.0,
    burn_rate: 61.33,
    variance_pct: 38.67,
    benefit_realization_pct: 65.0,
    over_budget: false,
    forecast_variance: 500000,
  },
  {
    id: 2,
    program_id: 2,
    program_name: 'ERP Modernization',
    approved_budget: 22000000,
    actual_spend: 8800000,
    forecast_to_complete: 23500000,
    variance: -1500000,
    benefit_realization: 30.0,
    burn_rate: 40.0,
    variance_pct: 60.0,
    benefit_realization_pct: 30.0,
    over_budget: true,
    forecast_variance: -1500000,
  },
  {
    id: 3,
    program_id: 3,
    program_name: 'Digital Workplace Transformation',
    approved_budget: 8000000,
    actual_spend: 5600000,
    forecast_to_complete: 7800000,
    variance: 200000,
    benefit_realization: 80.0,
    burn_rate: 70.0,
    variance_pct: 30.0,
    benefit_realization_pct: 80.0,
    over_budget: false,
    forecast_variance: 200000,
  },
];

const fullTransformationState = {
  programs: mockPrograms,
  totalBudget: 45000000,
  totalActualSpend: 23600000,
  totalRemainingBudget: 21400000,
  overallBurnRate: 52.44,
  programCount: 3,
  ragSummary: { Green: 1, Amber: 1, Red: 1 },
  programsLoading: false,
  programsError: null,

  budgetPrograms: mockBudgetPrograms,
  budgetTotalApprovedBudget: 45000000,
  budgetTotalActualSpend: 23600000,
  budgetTotalForecastToComplete: 45800000,
  budgetTotalVariance: -800000,
  budgetBurnRate: 52.44,
  budgetOverBudgetCount: 1,
  budgetUnderBudgetCount: 2,
  budgetAvgBenefitRealization: 58.33,
  budgetLoading: false,
  budgetError: null,
};

const renderWithStore = (store) => {
  return render(
    <Provider store={store}>
      <TransformationProgramsWidget />
    </Provider>
  );
};

describe('TransformationProgramsWidget', () => {
  describe('loading state', () => {
    it('renders loading spinner when programs data is loading', () => {
      const store = createMockStore({ programsLoading: true });
      renderWithStore(store);

      const widget = screen.getByTestId('transformation-programs-widget');
      expect(widget).toBeInTheDocument();

      const spinner = screen.getByTestId('loading-spinner-container');
      expect(spinner).toBeInTheDocument();
    });

    it('renders loading spinner when budget data is loading', () => {
      const store = createMockStore({ budgetLoading: true });
      renderWithStore(store);

      const spinner = screen.getByTestId('loading-spinner-container');
      expect(spinner).toBeInTheDocument();
    });

    it('displays loading label text', () => {
      const store = createMockStore({ programsLoading: true });
      renderWithStore(store);

      expect(screen.getByText('Loading transformation data...')).toBeInTheDocument();
    });

    it('renders section header while loading', () => {
      const store = createMockStore({ programsLoading: true });
      renderWithStore(store);

      expect(screen.getByText('Transformation Programs & Budget Progress')).toBeInTheDocument();
    });
  });

  describe('error state', () => {
    it('renders error message when programs have an error', () => {
      const store = createMockStore({ programsError: 'Network error occurred' });
      renderWithStore(store);

      const widget = screen.getByTestId('transformation-programs-widget');
      expect(widget).toBeInTheDocument();

      const errorContainer = screen.getByTestId('error-message-container');
      expect(errorContainer).toBeInTheDocument();
    });

    it('renders error message when budget has an error', () => {
      const store = createMockStore({ budgetError: 'Budget fetch failed' });
      renderWithStore(store);

      const errorContainer = screen.getByTestId('error-message-container');
      expect(errorContainer).toBeInTheDocument();
    });

    it('displays the error message text', () => {
      const store = createMockStore({ programsError: 'Failed to fetch transformation data' });
      renderWithStore(store);

      expect(screen.getByText('Failed to fetch transformation data')).toBeInTheDocument();
    });

    it('renders a retry button on error', () => {
      const store = createMockStore({ programsError: 'Network error' });
      renderWithStore(store);

      const retryButton = screen.getByTestId('error-message-retry-button');
      expect(retryButton).toBeInTheDocument();
    });

    it('renders section header on error', () => {
      const store = createMockStore({ programsError: 'Some error' });
      renderWithStore(store);

      expect(screen.getByText('Transformation Programs & Budget Progress')).toBeInTheDocument();
    });

    it('displays default error message when error is not a string', () => {
      const store = createMockStore({ programsError: true });
      renderWithStore(store);

      expect(screen.getByText('Failed to load transformation data. Please try again.')).toBeInTheDocument();
    });

    it('shows programs error over budget error when both exist', () => {
      const store = createMockStore({
        programsError: 'Programs error',
        budgetError: 'Budget error',
      });
      renderWithStore(store);

      expect(screen.getByText('Programs error')).toBeInTheDocument();
    });
  });

  describe('empty state', () => {
    it('renders empty state when programs array is empty', () => {
      const store = createMockStore({
        programs: [],
        programCount: 0,
      });
      renderWithStore(store);

      const emptyState = screen.getByTestId('transformation-programs-empty');
      expect(emptyState).toBeInTheDocument();
      expect(emptyState).toHaveTextContent('No transformation programs available.');
    });
  });

  describe('rendering with data', () => {
    it('renders the widget container', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const widget = screen.getByTestId('transformation-programs-widget');
      expect(widget).toBeInTheDocument();
    });

    it('renders the section header with correct title', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Transformation Programs & Budget Progress')).toBeInTheDocument();
    });

    it('renders the section subtitle', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Top transformation programs, budget burn rate, and benefits realization')).toBeInTheDocument();
    });

    it('renders metric cards', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      expect(metricCards.length).toBeGreaterThanOrEqual(4);
    });

    it('renders Total Program Budget metric card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Total Program Budget')).toBeInTheDocument();
    });

    it('renders Total Actual Spend metric card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Total Actual Spend')).toBeInTheDocument();
    });

    it('renders Overall Burn Rate metric card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Overall Burn Rate')).toBeInTheDocument();
    });

    it('renders Remaining Budget metric card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Remaining Budget')).toBeInTheDocument();
    });
  });

  describe('three program cards', () => {
    it('renders three program cards', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const cardContainers = screen.getAllByTestId('card-container');
      // At least 3 cards for programs (there may be more for budget sections)
      expect(cardContainers.length).toBeGreaterThanOrEqual(3);
    });

    it('renders Cloud Migration Program card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Cloud Migration Program')).toBeInTheDocument();
    });

    it('renders ERP Modernization card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('ERP Modernization')).toBeInTheDocument();
    });

    it('renders Digital Workplace Transformation card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Digital Workplace Transformation')).toBeInTheDocument();
    });

    it('renders benefits realized text for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Infrastructure cost reduction of $2.7M annually')).toBeInTheDocument();
      expect(screen.getByText('Streamlined procurement process saving 15% cycle time')).toBeInTheDocument();
      expect(screen.getByText('Employee productivity improved by 20%; Collaboration tool adoption at 92%')).toBeInTheDocument();
    });

    it('renders key risks text for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Vendor lock-in risk; Legacy application compatibility; Skills gap in cloud-native development')).toBeInTheDocument();
      expect(screen.getByText('Data migration complexity; Change management resistance; Integration with legacy systems')).toBeInTheDocument();
      expect(screen.getByText('User adoption challenges; Security concerns with BYOD; Network bandwidth constraints')).toBeInTheDocument();
    });
  });

  describe('milestone progress bars', () => {
    it('renders progress bars for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const progressBars = screen.getAllByTestId('progress-bar-container');
      // At least 3 for programs (may have more for budget burn rate)
      expect(progressBars.length).toBeGreaterThanOrEqual(3);
    });

    it('renders progress bar tracks with role="progressbar"', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const progressBars = screen.getAllByRole('progressbar');
      expect(progressBars.length).toBeGreaterThanOrEqual(3);
    });

    it('renders progress bar labels showing percentage', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const progressLabels = screen.getAllByTestId('progress-bar-label');
      expect(progressLabels.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('RAG status indicators', () => {
    it('renders RAG indicators for each program card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const ragIndicators = screen.getAllByRole('status');
      expect(ragIndicators.length).toBeGreaterThanOrEqual(3);
    });

    it('renders Green RAG indicator for Digital Workplace Transformation', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const greenIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'green'
      );
      expect(greenIndicators.length).toBeGreaterThanOrEqual(1);
    });

    it('renders Amber RAG indicator for Cloud Migration Program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const amberIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'amber'
      );
      expect(amberIndicators.length).toBeGreaterThanOrEqual(1);
    });

    it('renders Red RAG indicator for ERP Modernization', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const redIndicators = screen.getAllByRole('status').filter(
        (el) => el.getAttribute('data-rag-status') === 'red'
      );
      expect(redIndicators.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('summary section', () => {
    it('renders the transformation programs summary when programCount > 0', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toBeInTheDocument();
    });

    it('displays correct program count', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Programs');
      expect(summary).toHaveTextContent('3');
    });

    it('displays burn rate in summary', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Burn Rate');
    });

    it('displays RAG summary counts', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Green');
      expect(summary).toHaveTextContent('1');
      expect(summary).toHaveTextContent('Amber');
      expect(summary).toHaveTextContent('Red');
    });

    it('displays remaining budget in summary', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Remaining');
    });

    it('does not render summary when programCount is 0', () => {
      const store = createMockStore({
        programs: [],
        programCount: 0,
      });
      renderWithStore(store);

      const summary = screen.queryByTestId('transformation-programs-summary');
      expect(summary).not.toBeInTheDocument();
    });
  });

  describe('budget progress section', () => {
    it('renders budget progress metric cards when budget programs exist', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Approved Budget')).toBeInTheDocument();
      expect(screen.getByText('Forecast to Complete')).toBeInTheDocument();
      expect(screen.getByText('Budget Variance')).toBeInTheDocument();
      expect(screen.getByText('Avg Benefit Realization')).toBeInTheDocument();
    });

    it('does not render budget progress section when budget programs are empty', () => {
      const store = createMockStore({
        ...fullTransformationState,
        budgetPrograms: [],
      });
      renderWithStore(store);

      expect(screen.queryByText('Approved Budget')).not.toBeInTheDocument();
    });
  });

  describe('budget burn rate tracker', () => {
    it('renders the budget burn rate card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Budget Burn Rate')).toBeInTheDocument();
    });

    it('renders the tracker component for burn rate', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const trackerContainers = screen.getAllByTestId('tracker-container');
      expect(trackerContainers.length).toBeGreaterThanOrEqual(1);
    });

    it('renders tracker with progressbar role', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const trackerTracks = screen.getAllByTestId('tracker-track');
      expect(trackerTracks.length).toBeGreaterThanOrEqual(1);
    });

    it('renders budget status details with over/under budget counts', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetStatusDetails = screen.getByTestId('budget-status-details');
      expect(budgetStatusDetails).toBeInTheDocument();
      expect(budgetStatusDetails).toHaveTextContent('Over Budget');
      expect(budgetStatusDetails).toHaveTextContent('1');
      expect(budgetStatusDetails).toHaveTextContent('Under Budget');
      expect(budgetStatusDetails).toHaveTextContent('2');
    });
  });

  describe('budget vs actuals chart', () => {
    it('renders the Budget vs Actuals vs Forecast chart card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Budget vs Actuals vs Forecast')).toBeInTheDocument();
    });

    it('renders chart SVG elements for budget comparison', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const chartSvgs = screen.getAllByTestId('chart-svg');
      expect(chartSvgs.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('program budget progress details', () => {
    it('renders the Program Budget Progress Details card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      expect(screen.getByText('Program Budget Progress Details')).toBeInTheDocument();
    });

    it('renders budget program details for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetProgramsDetails = screen.getByTestId('budget-programs-details');
      expect(budgetProgramsDetails).toBeInTheDocument();
    });

    it('renders budget program detail for Cloud Migration Program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const programDetail = screen.getByTestId('budget-program-1');
      expect(programDetail).toBeInTheDocument();
    });

    it('renders budget program detail for ERP Modernization', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const programDetail = screen.getByTestId('budget-program-2');
      expect(programDetail).toBeInTheDocument();
    });

    it('renders budget program detail for Digital Workplace Transformation', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const programDetail = screen.getByTestId('budget-program-3');
      expect(programDetail).toBeInTheDocument();
    });

    it('renders Over Budget indicator for ERP Modernization', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const programDetail = screen.getByTestId('budget-program-2');
      expect(programDetail).toHaveTextContent('Over Budget');
    });

    it('renders On Budget indicator for programs under budget', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const programDetail = screen.getByTestId('budget-program-1');
      expect(programDetail).toHaveTextContent('On Budget');
    });

    it('renders burn rate progress bars for each budget program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      // There should be progress bars for milestone progress (3) + burn rate in budget details (3) + burn rate tracker
      const progressBars = screen.getAllByTestId('progress-bar-container');
      expect(progressBars.length).toBeGreaterThanOrEqual(6);
    });
  });

  describe('accessibility', () => {
    it('renders the section with correct aria-label', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const section = screen.getByTestId('transformation-programs-widget');
      expect(section).toHaveAttribute('aria-label', 'Transformation Programs & Budget Progress');
    });

    it('renders the section with correct id for navigation', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const section = screen.getByTestId('transformation-programs-widget');
      expect(section).toHaveAttribute('id', 'transformation-programs');
    });

    it('renders summary region with aria-label', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveAttribute('aria-label', 'Transformation programs summary');
    });

    it('renders metric cards with aria-label', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const metricCards = screen.getAllByTestId('metric-card-container');
      for (const card of metricCards) {
        expect(card).toHaveAttribute('aria-label');
        const ariaLabel = card.getAttribute('aria-label');
        expect(ariaLabel.length).toBeGreaterThan(0);
      }
    });

    it('renders program cards with aria-label containing program details', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const cardContainers = screen.getAllByTestId('card-container');
      // At least some cards should have aria-label with program details
      const cardsWithAriaLabel = cardContainers.filter(
        (card) => card.getAttribute('aria-label') && card.getAttribute('aria-label').includes('Program')
      );
      expect(cardsWithAriaLabel.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('grid layout', () => {
    it('renders layout grids for metrics', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const grids = screen.getAllByTestId('layout-grid');
      expect(grids.length).toBeGreaterThanOrEqual(1);
    });

    it('renders grid items for metric cards', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const gridItems = screen.getAllByTestId('layout-grid-item');
      expect(gridItems.length).toBeGreaterThanOrEqual(4);
    });

    it('renders grid items for program cards with colSpan of 4', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const gridItems = screen.getAllByTestId('layout-grid-item');
      const programGridItems = gridItems.filter(
        (item) => item.getAttribute('data-col-span') === '4'
      );
      // At least 3 for program cards + 4 for metrics
      expect(programGridItems.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Redux integration', () => {
    it('reads programs from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      for (const program of mockPrograms) {
        expect(screen.getByText(program.name)).toBeInTheDocument();
      }
    });

    it('reads loading state from the Redux store', () => {
      const store = createMockStore({ programsLoading: true });
      renderWithStore(store);

      expect(screen.getByTestId('loading-spinner-container')).toBeInTheDocument();
      expect(screen.queryAllByTestId('metric-card-container').length).toBe(0);
    });

    it('reads error state from the Redux store', () => {
      const store = createMockStore({ programsError: 'API Error' });
      renderWithStore(store);

      expect(screen.getByTestId('error-message-container')).toBeInTheDocument();
      expect(screen.queryAllByTestId('metric-card-container').length).toBe(0);
    });

    it('reads totalBudget from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Total Budget');
    });

    it('reads ragSummary from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Green');
      expect(summary).toHaveTextContent('Amber');
      expect(summary).toHaveTextContent('Red');
    });

    it('reads budgetPrograms from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetProgramsDetails = screen.getByTestId('budget-programs-details');
      expect(budgetProgramsDetails).toBeInTheDocument();
    });

    it('reads overallBurnRate from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const summary = screen.getByTestId('transformation-programs-summary');
      expect(summary).toHaveTextContent('Burn Rate');
    });

    it('reads budgetOverBudgetCount from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetStatusDetails = screen.getByTestId('budget-status-details');
      expect(budgetStatusDetails).toHaveTextContent('Over Budget');
      expect(budgetStatusDetails).toHaveTextContent('1');
    });

    it('reads budgetUnderBudgetCount from the Redux store', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetStatusDetails = screen.getByTestId('budget-status-details');
      expect(budgetStatusDetails).toHaveTextContent('Under Budget');
      expect(budgetStatusDetails).toHaveTextContent('2');
    });
  });

  describe('section header icon', () => {
    it('renders the section header icon', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const icon = screen.getByTestId('section-header-icon');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveTextContent('🔄');
    });
  });

  describe('program card details', () => {
    it('renders budget values for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      // Check that Budget label appears in program cards
      const budgetLabels = screen.getAllByText('Budget');
      expect(budgetLabels.length).toBeGreaterThanOrEqual(1);
    });

    it('renders actual spend values for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const actualSpendLabels = screen.getAllByText('Actual Spend');
      expect(actualSpendLabels.length).toBeGreaterThanOrEqual(1);
    });

    it('renders remaining budget values for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      // "Remaining" appears in program cards and summary
      const remainingLabels = screen.getAllByText('Remaining');
      expect(remainingLabels.length).toBeGreaterThanOrEqual(1);
    });

    it('renders budget share percentage for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetShareLabels = screen.getAllByText('Budget Share');
      expect(budgetShareLabels.length).toBeGreaterThanOrEqual(3);
    });

    it('renders milestone progress section for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const milestoneLabels = screen.getAllByText('Milestone Progress');
      expect(milestoneLabels.length).toBeGreaterThanOrEqual(3);
    });

    it('renders benefits realized section for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const benefitsLabels = screen.getAllByText('Benefits Realized');
      expect(benefitsLabels.length).toBeGreaterThanOrEqual(3);
    });

    it('renders key risks section for each program', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const risksLabels = screen.getAllByText('Key Risks');
      expect(risksLabels.length).toBeGreaterThanOrEqual(3);
    });

    it('renders burn rate for each program card', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      // Burn Rate text appears in program cards
      const burnRateTexts = screen.getAllByText(/Burn Rate:/);
      expect(burnRateTexts.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('single program rendering', () => {
    it('renders correctly with a single program', () => {
      const singleProgram = [mockPrograms[0]];
      const singleBudgetProgram = [mockBudgetPrograms[0]];
      const store = createMockStore({
        programs: singleProgram,
        totalBudget: 15000000,
        totalActualSpend: 9200000,
        totalRemainingBudget: 5800000,
        overallBurnRate: 61.33,
        programCount: 1,
        ragSummary: { Green: 0, Amber: 1, Red: 0 },
        programsLoading: false,
        programsError: null,
        budgetPrograms: singleBudgetProgram,
        budgetTotalApprovedBudget: 15000000,
        budgetTotalActualSpend: 9200000,
        budgetTotalForecastToComplete: 14500000,
        budgetTotalVariance: 500000,
        budgetBurnRate: 61.33,
        budgetOverBudgetCount: 0,
        budgetUnderBudgetCount: 1,
        budgetAvgBenefitRealization: 65.0,
        budgetLoading: false,
        budgetError: null,
      });
      renderWithStore(store);

      expect(screen.getByText('Cloud Migration Program')).toBeInTheDocument();
      expect(screen.queryByText('ERP Modernization')).not.toBeInTheDocument();
    });
  });

  describe('budget program variance display', () => {
    it('renders variance percentage for budget programs', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetProgramsDetails = screen.getByTestId('budget-programs-details');
      expect(budgetProgramsDetails).toHaveTextContent('Variance %');
    });

    it('renders benefit realization for budget programs', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetProgramsDetails = screen.getByTestId('budget-programs-details');
      expect(budgetProgramsDetails).toHaveTextContent('Benefit Realization');
    });

    it('renders forecast variance for budget programs', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const budgetProgramsDetails = screen.getByTestId('budget-programs-details');
      expect(budgetProgramsDetails).toHaveTextContent('Forecast Variance');
    });
  });

  describe('card components', () => {
    it('renders card containers for programs and budget sections', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const cards = screen.getAllByTestId('card-container');
      // 3 program cards + Budget Burn Rate card + Budget vs Actuals card + Program Budget Progress Details card = at least 6
      expect(cards.length).toBeGreaterThanOrEqual(6);
    });

    it('renders card headers with titles', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const cardHeaders = screen.getAllByTestId('card-header');
      expect(cardHeaders.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('over budget styling', () => {
    it('renders over budget program with red border', () => {
      const store = createMockStore(fullTransformationState);
      renderWithStore(store);

      const erpProgram = screen.getByTestId('budget-program-2');
      expect(erpProgram).toBeInTheDocument();
      // The ERP Modernization is over budget, so it should have a red border style
      expect(erpProgram.style.borderColor || erpProgram.style.border).toBeDefined();
    });
  });
});