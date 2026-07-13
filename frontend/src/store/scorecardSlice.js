import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchScorecard } from '../../services/scorecardService';

/**
 * Async thunk to fetch scorecard data from the backend API.
 * Calls scorecardService.fetchScorecard() and returns the parsed data.
 */
export const fetchScorecardData = createAsyncThunk(
  'scorecard/fetchScorecardData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchScorecard();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch scorecard data');
    }
  }
);

const initialState = {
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
};

const scorecardSlice = createSlice({
  name: 'scorecard',
  initialState,
  reducers: {
    clearScorecardError: (state) => {
      state.error = null;
    },
    resetScorecard: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchScorecardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchScorecardData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.metrics = action.payload.metrics || [];
        state.totalMetrics = action.payload.totalMetrics || 0;
        state.onTargetCount = action.payload.onTargetCount || 0;
        state.offTargetCount = action.payload.offTargetCount || 0;
        state.ragSummary = action.payload.ragSummary || {
          Green: 0,
          Amber: 0,
          Red: 0,
        };
        state.trendSummary = action.payload.trendSummary || {
          improving: 0,
          stable: 0,
          declining: 0,
        };
      })
      .addCase(fetchScorecardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch scorecard data';
      });
  },
});

export const { clearScorecardError, resetScorecard } = scorecardSlice.actions;

// Selectors
export const selectScorecardData = (state) => state.scorecard.data;
export const selectScorecardMetrics = (state) => state.scorecard.metrics;
export const selectScorecardTotalMetrics = (state) => state.scorecard.totalMetrics;
export const selectScorecardOnTargetCount = (state) => state.scorecard.onTargetCount;
export const selectScorecardOffTargetCount = (state) => state.scorecard.offTargetCount;
export const selectScorecardRagSummary = (state) => state.scorecard.ragSummary;
export const selectScorecardTrendSummary = (state) => state.scorecard.trendSummary;
export const selectScorecardLoading = (state) => state.scorecard.loading;
export const selectScorecardError = (state) => state.scorecard.error;

/**
 * Selects a single scorecard metric by its metric_name.
 *
 * @param {object} state - The Redux state
 * @param {string} metricName - The metric_name to find
 * @returns {object|undefined} The matching metric object or undefined
 */
export const selectScorecardMetricByName = (state, metricName) => {
  const metrics = state.scorecard.metrics;
  if (!Array.isArray(metrics) || !metricName) {
    return undefined;
  }
  return metrics.find((metric) => metric.metric_name === metricName);
};

/**
 * Selects scorecard metrics filtered by RAG status.
 *
 * @param {object} state - The Redux state
 * @param {string} ragStatus - The RAG status to filter by ('Green', 'Amber', 'Red')
 * @returns {Array<object>} Array of metrics matching the RAG status
 */
export const selectScorecardMetricsByRagStatus = (state, ragStatus) => {
  const metrics = state.scorecard.metrics;
  if (!Array.isArray(metrics) || !ragStatus) {
    return [];
  }
  return metrics.filter((metric) => metric.rag_status === ragStatus);
};

/**
 * Selects scorecard metrics filtered by trend.
 *
 * @param {object} state - The Redux state
 * @param {string} trend - The trend to filter by ('improving', 'stable', 'declining')
 * @returns {Array<object>} Array of metrics matching the trend
 */
export const selectScorecardMetricsByTrend = (state, trend) => {
  const metrics = state.scorecard.metrics;
  if (!Array.isArray(metrics) || !trend) {
    return [];
  }
  return metrics.filter((metric) => metric.trend === trend);
};

export default scorecardSlice.reducer;