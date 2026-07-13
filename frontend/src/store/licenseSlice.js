import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchLicenseSpend } from '../../services/licenseService';

/**
 * Async thunk to fetch license spend data from the backend API.
 * Calls licenseService.fetchLicenseSpend() and returns the parsed data.
 */
export const fetchLicenseData = createAsyncThunk(
  'license/fetchLicenseData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchLicenseSpend();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch license data');
    }
  }
);

const initialState = {
  data: null,
  totalCost: 0,
  totalPercentage: 0,
  vendorCount: 0,
  averageYoyChange: 0,
  yoySummary: {
    increasing: 0,
    decreasing: 0,
    flat: 0,
  },
  topVendor: null,
  vendors: [],
  loading: false,
  error: null,
};

const licenseSlice = createSlice({
  name: 'license',
  initialState,
  reducers: {
    clearLicenseError: (state) => {
      state.error = null;
    },
    resetLicense: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLicenseData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLicenseData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.totalCost = action.payload.totalCost || 0;
        state.totalPercentage = action.payload.totalPercentage || 0;
        state.vendorCount = action.payload.vendorCount || 0;
        state.averageYoyChange = action.payload.averageYoyChange || 0;
        state.yoySummary = action.payload.yoySummary || {
          increasing: 0,
          decreasing: 0,
          flat: 0,
        };
        state.topVendor = action.payload.topVendor || null;
        state.vendors = action.payload.vendors || [];
      })
      .addCase(fetchLicenseData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch license data';
      });
  },
});

export const { clearLicenseError, resetLicense } = licenseSlice.actions;

// Selectors
export const selectLicenseData = (state) => state.license.data;
export const selectLicenseTotalCost = (state) => state.license.totalCost;
export const selectLicenseTotalPercentage = (state) => state.license.totalPercentage;
export const selectLicenseVendorCount = (state) => state.license.vendorCount;
export const selectLicenseAverageYoyChange = (state) => state.license.averageYoyChange;
export const selectLicenseYoySummary = (state) => state.license.yoySummary;
export const selectLicenseTopVendor = (state) => state.license.topVendor;
export const selectLicenseVendors = (state) => state.license.vendors;
export const selectLicenseLoading = (state) => state.license.loading;
export const selectLicenseError = (state) => state.license.error;

/**
 * Selects a single license vendor by its vendor name.
 *
 * @param {object} state - The Redux state
 * @param {string} vendorName - The vendor name to find
 * @returns {object|undefined} The matching vendor object or undefined
 */
export const selectLicenseVendorByName = (state, vendorName) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors) || !vendorName) {
    return undefined;
  }
  return vendors.find((vendor) => vendor.vendor === vendorName);
};

/**
 * Selects license vendors filtered by YoY direction.
 *
 * @param {object} state - The Redux state
 * @param {string} direction - The YoY direction to filter by ('increase', 'decrease', 'flat')
 * @returns {Array<object>} Array of vendors matching the YoY direction
 */
export const selectLicenseVendorsByYoyDirection = (state, direction) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors) || !direction) {
    return [];
  }
  return vendors.filter((vendor) => vendor.yoy_direction === direction);
};

/**
 * Selects license vendors sorted by cost in descending order.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors sorted by cost descending
 */
export const selectLicenseVendorsSortedByCost = (state) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return [...vendors].sort((a, b) => b.cost - a.cost);
};

/**
 * Selects license cost data formatted for chart rendering.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendor data points for chart rendering
 */
export const selectLicenseChartData = (state) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.map((vendor) => ({
    vendor: vendor.vendor,
    cost: vendor.cost,
    percentage: vendor.percentage,
    computed_percentage: vendor.computed_percentage,
    yoy_change: vendor.yoy_change,
    yoy_direction: vendor.yoy_direction,
  }));
};

/**
 * Selects license vendors with increasing YoY change.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors with increasing costs
 */
export const selectLicenseVendorsIncreasing = (state) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.filter((vendor) => vendor.yoy_change > 0);
};

/**
 * Selects license vendors with decreasing YoY change.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors with decreasing costs
 */
export const selectLicenseVendorsDecreasing = (state) => {
  const vendors = state.license.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.filter((vendor) => vendor.yoy_change < 0);
};

export default licenseSlice.reducer;