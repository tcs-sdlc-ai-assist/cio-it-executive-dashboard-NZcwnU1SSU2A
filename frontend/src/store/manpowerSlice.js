import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchManpowerCost } from '../services/manpowerService';

/**
 * Async thunk to fetch manpower cost data from the backend API.
 * Calls manpowerService.fetchManpowerCost() and returns the parsed data.
 */
export const fetchManpowerData = createAsyncThunk(
  'manpower/fetchManpowerData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchManpowerCost();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch manpower data');
    }
  }
);

const initialState = {
  data: null,
  totalCost: 0,
  totalHeadcount: 0,
  costPerHead: 0,
  byWorkforceType: [],
  byLocation: [],
  breakdown: [],
  loading: false,
  error: null,
};

const manpowerSlice = createSlice({
  name: 'manpower',
  initialState,
  reducers: {
    clearManpowerError: (state) => {
      state.error = null;
    },
    resetManpower: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchManpowerData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchManpowerData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.totalCost = action.payload.totalCost || 0;
        state.totalHeadcount = action.payload.totalHeadcount || 0;
        state.costPerHead = action.payload.costPerHead || 0;
        state.byWorkforceType = action.payload.byWorkforceType || [];
        state.byLocation = action.payload.byLocation || [];
        state.breakdown = action.payload.breakdown || [];
      })
      .addCase(fetchManpowerData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch manpower data';
      });
  },
});

export const { clearManpowerError, resetManpower } = manpowerSlice.actions;

// Selectors
export const selectManpowerData = (state) => state.manpower.data;
export const selectManpowerTotalCost = (state) => state.manpower.totalCost;
export const selectManpowerTotalHeadcount = (state) => state.manpower.totalHeadcount;
export const selectManpowerCostPerHead = (state) => state.manpower.costPerHead;
export const selectManpowerByWorkforceType = (state) => state.manpower.byWorkforceType;
export const selectManpowerByLocation = (state) => state.manpower.byLocation;
export const selectManpowerBreakdown = (state) => state.manpower.breakdown;
export const selectManpowerLoading = (state) => state.manpower.loading;
export const selectManpowerError = (state) => state.manpower.error;

/**
 * Selects the FTE (Full-Time Employees) cost data from the workforce type breakdown.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The FTE workforce type object or undefined
 */
export const selectFTECost = (state) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType)) {
    return undefined;
  }
  return byWorkforceType.find((type) => type.workforce_type === 'Full-Time Employees');
};

/**
 * Selects the contractor cost data from the workforce type breakdown.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The contractor workforce type object or undefined
 */
export const selectContractorCost = (state) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType)) {
    return undefined;
  }
  return byWorkforceType.find((type) => type.workforce_type === 'Contractors');
};

/**
 * Selects the managed services (partner) cost data from the workforce type breakdown.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The managed services workforce type object or undefined
 */
export const selectManagedServicesCost = (state) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType)) {
    return undefined;
  }
  return byWorkforceType.find((type) => type.workforce_type === 'Managed Services');
};

/**
 * Selects the consultant cost data from the workforce type breakdown.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The consultant workforce type object or undefined
 */
export const selectConsultantCost = (state) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType)) {
    return undefined;
  }
  return byWorkforceType.find((type) => type.workforce_type === 'Consultants');
};

/**
 * Selects the location split data for a specific location.
 *
 * @param {object} state - The Redux state
 * @param {string} location - The location name to find ('Onshore', 'Offshore', 'Nearshore')
 * @returns {object|undefined} The matching location object or undefined
 */
export const selectManpowerByLocationName = (state, location) => {
  const byLocation = state.manpower.byLocation;
  if (!Array.isArray(byLocation) || !location) {
    return undefined;
  }
  return byLocation.find((loc) => loc.location === location);
};

/**
 * Selects a specific workforce type data by its type name.
 *
 * @param {object} state - The Redux state
 * @param {string} workforceType - The workforce type name to find
 * @returns {object|undefined} The matching workforce type object or undefined
 */
export const selectManpowerByWorkforceTypeName = (state, workforceType) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType) || !workforceType) {
    return undefined;
  }
  return byWorkforceType.find((type) => type.workforce_type === workforceType);
};

/**
 * Selects manpower breakdown items filtered by workforce type.
 *
 * @param {object} state - The Redux state
 * @param {string} workforceType - The workforce type to filter by
 * @returns {Array<object>} Array of breakdown items matching the workforce type
 */
export const selectBreakdownByWorkforceType = (state, workforceType) => {
  const breakdown = state.manpower.breakdown;
  if (!Array.isArray(breakdown) || !workforceType) {
    return [];
  }
  return breakdown.filter((item) => item.workforce_type === workforceType);
};

/**
 * Selects manpower breakdown items filtered by location.
 *
 * @param {object} state - The Redux state
 * @param {string} location - The location to filter by
 * @returns {Array<object>} Array of breakdown items matching the location
 */
export const selectBreakdownByLocation = (state, location) => {
  const breakdown = state.manpower.breakdown;
  if (!Array.isArray(breakdown) || !location) {
    return [];
  }
  return breakdown.filter((item) => item.location === location);
};

/**
 * Selects manpower breakdown sorted by cost in descending order.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of breakdown items sorted by cost descending
 */
export const selectBreakdownSortedByCost = (state) => {
  const breakdown = state.manpower.breakdown;
  if (!Array.isArray(breakdown)) {
    return [];
  }
  return [...breakdown].sort((a, b) => b.cost - a.cost);
};

/**
 * Selects workforce type chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of workforce type data points for chart rendering
 */
export const selectWorkforceTypeChartData = (state) => {
  const byWorkforceType = state.manpower.byWorkforceType;
  if (!Array.isArray(byWorkforceType)) {
    return [];
  }
  return byWorkforceType.map((type) => ({
    workforce_type: type.workforce_type,
    total_cost: type.total_cost,
    total_headcount: type.total_headcount,
    cost_share_pct: type.cost_share_pct,
    headcount_share_pct: type.headcount_share_pct,
    cost_per_head: type.cost_per_head,
  }));
};

/**
 * Selects location chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of location data points for chart rendering
 */
export const selectLocationChartData = (state) => {
  const byLocation = state.manpower.byLocation;
  if (!Array.isArray(byLocation)) {
    return [];
  }
  return byLocation.map((loc) => ({
    location: loc.location,
    total_cost: loc.total_cost,
    total_headcount: loc.total_headcount,
    cost_share_pct: loc.cost_share_pct,
    headcount_share_pct: loc.headcount_share_pct,
    cost_per_head: loc.cost_per_head,
  }));
};

/**
 * Selects the onshore location data.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The onshore location object or undefined
 */
export const selectOnshoreCost = (state) => {
  return selectManpowerByLocationName(state, 'Onshore');
};

/**
 * Selects the offshore location data.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The offshore location object or undefined
 */
export const selectOffshoreCost = (state) => {
  return selectManpowerByLocationName(state, 'Offshore');
};

/**
 * Selects the nearshore location data.
 *
 * @param {object} state - The Redux state
 * @returns {object|undefined} The nearshore location object or undefined
 */
export const selectNearshoreCost = (state) => {
  return selectManpowerByLocationName(state, 'Nearshore');
};

export default manpowerSlice.reducer;