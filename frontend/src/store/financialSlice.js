import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchFinancialOverview } from '../../services/financialService';

/**
 * Async thunk to fetch financial overview data from the backend API.
 * Calls financialService.fetchFinancialOverview() and returns the parsed data.
 */
export const fetchFinancialData = createAsyncThunk(
  'financial/fetchFinancialData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchFinancialOverview();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch financial data');
    }
  }
);

const initialState = {
  data: null,
  totalBudget: 0,
  totalActuals: 0,
  totalForecast: 0,
  totalVariance: 0,
  totalVariancePct: 0,
  totalUtilizationPct: 0,
  overBudgetCount: 0,
  underBudgetCount: 0,
  categories: [],
  budgetVsActual: [],
  runVsChange: [],
  loading: false,
  error: null,
};

const financialSlice = createSlice({
  name: 'financial',
  initialState,
  reducers: {
    clearFinancialError: (state) => {
      state.error = null;
    },
    resetFinancial: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFinancialData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFinancialData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.totalBudget = action.payload.totalBudget || 0;
        state.totalActuals = action.payload.totalActuals || 0;
        state.totalForecast = action.payload.totalForecast || 0;
        state.totalVariance = action.payload.totalVariance || 0;
        state.totalVariancePct = action.payload.totalVariancePct || 0;
        state.totalUtilizationPct = action.payload.totalUtilizationPct || 0;
        state.overBudgetCount = action.payload.overBudgetCount || 0;
        state.underBudgetCount = action.payload.underBudgetCount || 0;
        state.categories = action.payload.categories || [];
        state.budgetVsActual = action.payload.budgetVsActual || [];
        state.runVsChange = action.payload.runVsChange || [];
      })
      .addCase(fetchFinancialData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch financial data';
      });
  },
});

export const { clearFinancialError, resetFinancial } = financialSlice.actions;

// Selectors
export const selectFinancialData = (state) => state.financial.data;
export const selectFinancialTotalBudget = (state) => state.financial.totalBudget;
export const selectFinancialTotalActuals = (state) => state.financial.totalActuals;
export const selectFinancialTotalForecast = (state) => state.financial.totalForecast;
export const selectFinancialTotalVariance = (state) => state.financial.totalVariance;
export const selectFinancialTotalVariancePct = (state) => state.financial.totalVariancePct;
export const selectFinancialTotalUtilizationPct = (state) => state.financial.totalUtilizationPct;
export const selectFinancialOverBudgetCount = (state) => state.financial.overBudgetCount;
export const selectFinancialUnderBudgetCount = (state) => state.financial.underBudgetCount;
export const selectFinancialCategories = (state) => state.financial.categories;
export const selectFinancialBudgetVsActual = (state) => state.financial.budgetVsActual;
export const selectFinancialRunVsChange = (state) => state.financial.runVsChange;
export const selectFinancialLoading = (state) => state.financial.loading;
export const selectFinancialError = (state) => state.financial.error;

/**
 * Selects the total spend (totalActuals) from the financial state.
 *
 * @param {object} state - The Redux state
 * @returns {number} The total actual spend
 */
export const selectFinancialTotalSpend = (state) => state.financial.totalActuals;

/**
 * Selects a single financial category by its category name.
 *
 * @param {object} state - The Redux state
 * @param {string} categoryName - The category name to find
 * @returns {object|undefined} The matching category object or undefined
 */
export const selectFinancialCategoryByName = (state, categoryName) => {
  const categories = state.financial.categories;
  if (!Array.isArray(categories) || !categoryName) {
    return undefined;
  }
  return categories.find((category) => category.category === categoryName);
};

/**
 * Selects financial categories filtered by spend type.
 *
 * @param {object} state - The Redux state
 * @param {string} spendType - The spend type to filter by ('CapEx' or 'OpEx')
 * @returns {Array<object>} Array of categories matching the spend type
 */
export const selectFinancialCategoriesBySpendType = (state, spendType) => {
  const categories = state.financial.categories;
  if (!Array.isArray(categories) || !spendType) {
    return [];
  }
  return categories.filter((category) => category.spend_type === spendType);
};

/**
 * Selects financial categories that are over budget.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of categories where actuals exceed budget
 */
export const selectFinancialOverBudgetCategories = (state) => {
  const categories = state.financial.categories;
  if (!Array.isArray(categories)) {
    return [];
  }
  return categories.filter((category) => category.over_budget === true);
};

/**
 * Selects financial categories that are under budget.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of categories where actuals are within budget
 */
export const selectFinancialUnderBudgetCategories = (state) => {
  const categories = state.financial.categories;
  if (!Array.isArray(categories)) {
    return [];
  }
  return categories.filter((category) => category.over_budget === false);
};

/**
 * Selects run vs change spend data for a specific spend type.
 *
 * @param {object} state - The Redux state
 * @param {string} spendType - The spend type to find ('CapEx' or 'OpEx')
 * @returns {object|undefined} The matching run vs change spend object or undefined
 */
export const selectRunVsChangeBySpendType = (state, spendType) => {
  const runVsChange = state.financial.runVsChange;
  if (!Array.isArray(runVsChange) || !spendType) {
    return undefined;
  }
  return runVsChange.find((item) => item.spend_type === spendType);
};

/**
 * Selects budget vs actual chart time series data.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of budget vs actual data points for chart rendering
 */
export const selectFinancialChartTimeSeries = (state) => {
  const budgetVsActual = state.financial.budgetVsActual;
  if (!Array.isArray(budgetVsActual)) {
    return [];
  }
  return budgetVsActual.map((item) => ({
    category: item.category,
    budget: item.budget,
    actuals: item.actuals,
    forecast: item.forecast,
    variance: item.variance,
    variance_pct: item.variance_pct,
    utilization_pct: item.utilization_pct,
    over_budget: item.over_budget,
  }));
};

export default financialSlice.reducer;