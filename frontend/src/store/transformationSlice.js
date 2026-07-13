import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchMidTermPlan, fetchTopPrograms, fetchBudgetProgress } from '../services/transformationService';

/**
 * Async thunk to fetch mid-term plan data from the backend API.
 * Calls transformationService.fetchMidTermPlan() and returns the parsed data.
 */
export const fetchMidTermPlanData = createAsyncThunk(
  'transformation/fetchMidTermPlanData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchMidTermPlan();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch mid-term plan data');
    }
  }
);

/**
 * Async thunk to fetch top transformation programs from the backend API.
 * Calls transformationService.fetchTopPrograms() with optional limit and returns the parsed data.
 *
 * @param {number|null} [limit=null] - Optional maximum number of programs to return
 */
export const fetchTopProgramsData = createAsyncThunk(
  'transformation/fetchTopProgramsData',
  async (limit = null, { rejectWithValue }) => {
    try {
      const data = await fetchTopPrograms(limit);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch top programs data');
    }
  }
);

/**
 * Async thunk to fetch transformation budget progress from the backend API.
 * Calls transformationService.fetchBudgetProgress() and returns the parsed data.
 */
export const fetchBudgetProgressData = createAsyncThunk(
  'transformation/fetchBudgetProgressData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchBudgetProgress();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch budget progress data');
    }
  }
);

const initialState = {
  // Mid-term plan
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

  // Top programs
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

  // Budget progress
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
};

const transformationSlice = createSlice({
  name: 'transformation',
  initialState,
  reducers: {
    clearMidTermError: (state) => {
      state.midTermError = null;
    },
    clearProgramsError: (state) => {
      state.programsError = null;
    },
    clearBudgetError: (state) => {
      state.budgetError = null;
    },
    resetTransformation: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // fetchMidTermPlanData
      .addCase(fetchMidTermPlanData.pending, (state) => {
        state.midTermLoading = true;
        state.midTermError = null;
      })
      .addCase(fetchMidTermPlanData.fulfilled, (state, action) => {
        state.midTermLoading = false;
        state.midTermError = null;
        state.midTermData = action.payload;
        state.totalGoals = action.payload.totalGoals || 0;
        state.avgProgress = action.payload.avgProgress || 0;
        state.statusSummary = action.payload.statusSummary || {
          'On Track': 0,
          'At Risk': 0,
          'Behind': 0,
        };
        state.byPillar = action.payload.byPillar || [];
        state.goals = action.payload.goals || [];
      })
      .addCase(fetchMidTermPlanData.rejected, (state, action) => {
        state.midTermLoading = false;
        state.midTermError = action.payload || 'Failed to fetch mid-term plan data';
      })
      // fetchTopProgramsData
      .addCase(fetchTopProgramsData.pending, (state) => {
        state.programsLoading = true;
        state.programsError = null;
      })
      .addCase(fetchTopProgramsData.fulfilled, (state, action) => {
        state.programsLoading = false;
        state.programsError = null;
        state.programsData = action.payload;
        state.totalBudget = action.payload.totalBudget || 0;
        state.totalActualSpend = action.payload.totalActualSpend || 0;
        state.totalRemainingBudget = action.payload.totalRemainingBudget || 0;
        state.overallBurnRate = action.payload.overallBurnRate || 0;
        state.programCount = action.payload.programCount || 0;
        state.ragSummary = action.payload.ragSummary || {
          Green: 0,
          Amber: 0,
          Red: 0,
        };
        state.programs = action.payload.programs || [];
      })
      .addCase(fetchTopProgramsData.rejected, (state, action) => {
        state.programsLoading = false;
        state.programsError = action.payload || 'Failed to fetch top programs data';
      })
      // fetchBudgetProgressData
      .addCase(fetchBudgetProgressData.pending, (state) => {
        state.budgetLoading = true;
        state.budgetError = null;
      })
      .addCase(fetchBudgetProgressData.fulfilled, (state, action) => {
        state.budgetLoading = false;
        state.budgetError = null;
        state.budgetData = action.payload;
        state.budgetTotalApprovedBudget = action.payload.totalApprovedBudget || 0;
        state.budgetTotalActualSpend = action.payload.totalActualSpend || 0;
        state.budgetTotalForecastToComplete = action.payload.totalForecastToComplete || 0;
        state.budgetTotalVariance = action.payload.totalVariance || 0;
        state.budgetBurnRate = action.payload.burnRate || 0;
        state.budgetOverBudgetCount = action.payload.overBudgetCount || 0;
        state.budgetUnderBudgetCount = action.payload.underBudgetCount || 0;
        state.budgetAvgBenefitRealization = action.payload.avgBenefitRealization || 0;
        state.budgetPrograms = action.payload.programs || [];
      })
      .addCase(fetchBudgetProgressData.rejected, (state, action) => {
        state.budgetLoading = false;
        state.budgetError = action.payload || 'Failed to fetch budget progress data';
      });
  },
});

export const {
  clearMidTermError,
  clearProgramsError,
  clearBudgetError,
  resetTransformation,
} = transformationSlice.actions;

// Selectors — Mid-Term Plan
export const selectMidTermData = (state) => state.transformation.midTermData;
export const selectTotalGoals = (state) => state.transformation.totalGoals;
export const selectAvgProgress = (state) => state.transformation.avgProgress;
export const selectStatusSummary = (state) => state.transformation.statusSummary;
export const selectByPillar = (state) => state.transformation.byPillar;
export const selectGoals = (state) => state.transformation.goals;
export const selectMidTermLoading = (state) => state.transformation.midTermLoading;
export const selectMidTermError = (state) => state.transformation.midTermError;

// Selectors — Top Programs
export const selectProgramsData = (state) => state.transformation.programsData;
export const selectTotalBudget = (state) => state.transformation.totalBudget;
export const selectTotalActualSpend = (state) => state.transformation.totalActualSpend;
export const selectTotalRemainingBudget = (state) => state.transformation.totalRemainingBudget;
export const selectOverallBurnRate = (state) => state.transformation.overallBurnRate;
export const selectProgramCount = (state) => state.transformation.programCount;
export const selectRagSummary = (state) => state.transformation.ragSummary;
export const selectPrograms = (state) => state.transformation.programs;
export const selectProgramsLoading = (state) => state.transformation.programsLoading;
export const selectProgramsError = (state) => state.transformation.programsError;

// Selectors — Budget Progress
export const selectBudgetData = (state) => state.transformation.budgetData;
export const selectBudgetTotalApprovedBudget = (state) => state.transformation.budgetTotalApprovedBudget;
export const selectBudgetTotalActualSpend = (state) => state.transformation.budgetTotalActualSpend;
export const selectBudgetTotalForecastToComplete = (state) => state.transformation.budgetTotalForecastToComplete;
export const selectBudgetTotalVariance = (state) => state.transformation.budgetTotalVariance;
export const selectBudgetBurnRate = (state) => state.transformation.budgetBurnRate;
export const selectBudgetOverBudgetCount = (state) => state.transformation.budgetOverBudgetCount;
export const selectBudgetUnderBudgetCount = (state) => state.transformation.budgetUnderBudgetCount;
export const selectBudgetAvgBenefitRealization = (state) => state.transformation.budgetAvgBenefitRealization;
export const selectBudgetPrograms = (state) => state.transformation.budgetPrograms;
export const selectBudgetLoading = (state) => state.transformation.budgetLoading;
export const selectBudgetError = (state) => state.transformation.budgetError;

/**
 * Selects a single strategic goal by its pillar name.
 *
 * @param {object} state - The Redux state
 * @param {string} pillar - The pillar name to find
 * @returns {object|undefined} The matching goal object or undefined
 */
export const selectGoalByPillar = (state, pillar) => {
  const goals = state.transformation.goals;
  if (!Array.isArray(goals) || !pillar) {
    return undefined;
  }
  return goals.find((goal) => goal.pillar === pillar);
};

/**
 * Selects strategic goals filtered by progress status.
 *
 * @param {object} state - The Redux state
 * @param {string} progressStatus - The progress status to filter by ('On Track', 'At Risk', 'Behind')
 * @returns {Array<object>} Array of goals matching the progress status
 */
export const selectGoalsByProgressStatus = (state, progressStatus) => {
  const goals = state.transformation.goals;
  if (!Array.isArray(goals) || !progressStatus) {
    return [];
  }
  return goals.filter((goal) => goal.progress_status === progressStatus);
};

/**
 * Selects a single transformation program by its name.
 *
 * @param {object} state - The Redux state
 * @param {string} programName - The program name to find
 * @returns {object|undefined} The matching program object or undefined
 */
export const selectProgramByName = (state, programName) => {
  const programs = state.transformation.programs;
  if (!Array.isArray(programs) || !programName) {
    return undefined;
  }
  return programs.find((program) => program.name === programName);
};

/**
 * Selects transformation programs filtered by RAG status.
 *
 * @param {object} state - The Redux state
 * @param {string} ragStatus - The RAG status to filter by ('Green', 'Amber', 'Red')
 * @returns {Array<object>} Array of programs matching the RAG status
 */
export const selectProgramsByRagStatus = (state, ragStatus) => {
  const programs = state.transformation.programs;
  if (!Array.isArray(programs) || !ragStatus) {
    return [];
  }
  return programs.filter((program) => program.rag_status === ragStatus);
};

/**
 * Selects transformation programs that are over budget.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of programs where actual spend exceeds budget
 */
export const selectProgramsOverBudget = (state) => {
  const programs = state.transformation.programs;
  if (!Array.isArray(programs)) {
    return [];
  }
  return programs.filter((program) => program.over_budget === true);
};

/**
 * Selects transformation programs sorted by budget in descending order.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of programs sorted by budget descending
 */
export const selectProgramsSortedByBudget = (state) => {
  const programs = state.transformation.programs;
  if (!Array.isArray(programs)) {
    return [];
  }
  return [...programs].sort((a, b) => b.budget - a.budget);
};

/**
 * Selects budget programs that are over budget (forecast exceeds approved).
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of budget programs where forecast exceeds approved budget
 */
export const selectBudgetProgramsOverBudget = (state) => {
  const budgetPrograms = state.transformation.budgetPrograms;
  if (!Array.isArray(budgetPrograms)) {
    return [];
  }
  return budgetPrograms.filter((program) => program.over_budget === true);
};

/**
 * Selects a single budget program by its program name.
 *
 * @param {object} state - The Redux state
 * @param {string} programName - The program name to find
 * @returns {object|undefined} The matching budget program object or undefined
 */
export const selectBudgetProgramByName = (state, programName) => {
  const budgetPrograms = state.transformation.budgetPrograms;
  if (!Array.isArray(budgetPrograms) || !programName) {
    return undefined;
  }
  return budgetPrograms.find((program) => program.program_name === programName);
};

/**
 * Selects program chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of program data points for chart rendering
 */
export const selectProgramChartData = (state) => {
  const programs = state.transformation.programs;
  if (!Array.isArray(programs)) {
    return [];
  }
  return programs.map((program) => ({
    name: program.name,
    budget: program.budget,
    actual_spend: program.actual_spend,
    milestone_progress: program.milestone_progress,
    burn_rate: program.burn_rate,
    budget_share_pct: program.budget_share_pct,
    remaining_budget: program.remaining_budget,
    rag_status: program.rag_status,
    over_budget: program.over_budget,
  }));
};

/**
 * Selects budget progress chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of budget program data points for chart rendering
 */
export const selectBudgetChartData = (state) => {
  const budgetPrograms = state.transformation.budgetPrograms;
  if (!Array.isArray(budgetPrograms)) {
    return [];
  }
  return budgetPrograms.map((program) => ({
    program_name: program.program_name,
    approved_budget: program.approved_budget,
    actual_spend: program.actual_spend,
    forecast_to_complete: program.forecast_to_complete,
    variance: program.variance,
    variance_pct: program.variance_pct,
    benefit_realization: program.benefit_realization,
    benefit_realization_pct: program.benefit_realization_pct,
    burn_rate: program.burn_rate,
    over_budget: program.over_budget,
    forecast_variance: program.forecast_variance,
  }));
};

/**
 * Selects goals chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of goal data points for chart rendering
 */
export const selectGoalsChartData = (state) => {
  const goals = state.transformation.goals;
  if (!Array.isArray(goals)) {
    return [];
  }
  return goals.map((goal) => ({
    pillar: goal.pillar,
    goal: goal.goal,
    target_milestone: goal.target_milestone,
    progress_pct: goal.progress_pct,
    progress_status: goal.progress_status,
    remaining_pct: goal.remaining_pct,
  }));
};

/**
 * Selects whether any transformation data is currently loading.
 *
 * @param {object} state - The Redux state
 * @returns {boolean} True if any transformation-related data is loading
 */
export const selectTransformationAnyLoading = (state) => {
  return state.transformation.midTermLoading || state.transformation.programsLoading || state.transformation.budgetLoading;
};

/**
 * Selects whether any transformation-related error exists.
 *
 * @param {object} state - The Redux state
 * @returns {string|null} The first non-null error message, or null if no errors
 */
export const selectTransformationAnyError = (state) => {
  return state.transformation.midTermError || state.transformation.programsError || state.transformation.budgetError || null;
};

export default transformationSlice.reducer;