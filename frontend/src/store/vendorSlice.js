import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchVendors } from '../services/vendorService';

/**
 * Async thunk to fetch vendor spend data from the backend API.
 * Calls vendorService.fetchVendors() with optional sorting/filtering params and returns the parsed data.
 *
 * @param {object} [params] - Optional query parameters
 * @param {string} [params.sortBy] - Field to sort by
 * @param {string} [params.order] - Sort order ('ASC' or 'DESC')
 * @param {string} [params.filter] - Filter vendors by name
 * @param {string} [params.category] - Filter vendors by category
 * @param {number} [params.limit] - Maximum number of vendors to return
 */
export const fetchVendorData = createAsyncThunk(
  'vendor/fetchVendorData',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await fetchVendors(params);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch vendor data');
    }
  }
);

const initialState = {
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
};

const vendorSlice = createSlice({
  name: 'vendor',
  initialState,
  reducers: {
    clearVendorError: (state) => {
      state.error = null;
    },
    resetVendor: () => initialState,
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action) => {
      state.sortOrder = action.payload;
    },
    setFilterName: (state, action) => {
      state.filterName = action.payload;
    },
    setFilterCategory: (state, action) => {
      state.filterCategory = action.payload;
    },
    clearFilters: (state) => {
      state.filterName = '';
      state.filterCategory = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendorData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVendorData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.totalSpend = action.payload.totalSpend || 0;
        state.totalContractValue = action.payload.totalContractValue || 0;
        state.totalVariance = action.payload.totalVariance || 0;
        state.totalSpendVariancePct = action.payload.totalSpendVariancePct || 0;
        state.totalUtilizationPct = action.payload.totalUtilizationPct || 0;
        state.vendorCount = action.payload.vendorCount || 0;
        state.overContractCount = action.payload.overContractCount || 0;
        state.underContractCount = action.payload.underContractCount || 0;
        state.riskSummary = action.payload.riskSummary || {
          High: 0,
          Medium: 0,
          Low: 0,
        };
        state.byCategory = action.payload.byCategory || [];
        state.vendors = action.payload.vendors || [];
      })
      .addCase(fetchVendorData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch vendor data';
      });
  },
});

export const {
  clearVendorError,
  resetVendor,
  setSortBy,
  setSortOrder,
  setFilterName,
  setFilterCategory,
  clearFilters,
} = vendorSlice.actions;

// Selectors
export const selectVendorData = (state) => state.vendor.data;
export const selectVendorTotalSpend = (state) => state.vendor.totalSpend;
export const selectVendorTotalContractValue = (state) => state.vendor.totalContractValue;
export const selectVendorTotalVariance = (state) => state.vendor.totalVariance;
export const selectVendorTotalSpendVariancePct = (state) => state.vendor.totalSpendVariancePct;
export const selectVendorTotalUtilizationPct = (state) => state.vendor.totalUtilizationPct;
export const selectVendorCount = (state) => state.vendor.vendorCount;
export const selectVendorOverContractCount = (state) => state.vendor.overContractCount;
export const selectVendorUnderContractCount = (state) => state.vendor.underContractCount;
export const selectVendorRiskSummary = (state) => state.vendor.riskSummary;
export const selectVendorByCategory = (state) => state.vendor.byCategory;
export const selectVendors = (state) => state.vendor.vendors;
export const selectVendorSortBy = (state) => state.vendor.sortBy;
export const selectVendorSortOrder = (state) => state.vendor.sortOrder;
export const selectVendorFilterName = (state) => state.vendor.filterName;
export const selectVendorFilterCategory = (state) => state.vendor.filterCategory;
export const selectVendorLoading = (state) => state.vendor.loading;
export const selectVendorError = (state) => state.vendor.error;

/**
 * Selects the top N vendors sorted by annual_spend descending.
 *
 * @param {object} state - The Redux state
 * @param {number} [limit=5] - Maximum number of vendors to return
 * @returns {Array<object>} Array of top vendors sorted by annual spend
 */
export const selectTopVendors = (state, limit = 5) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return [...vendors]
    .sort((a, b) => b.annual_spend - a.annual_spend)
    .slice(0, limit);
};

/**
 * Selects a single vendor by its name.
 *
 * @param {object} state - The Redux state
 * @param {string} vendorName - The vendor name to find
 * @returns {object|undefined} The matching vendor object or undefined
 */
export const selectVendorByName = (state, vendorName) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors) || !vendorName) {
    return undefined;
  }
  return vendors.find((vendor) => vendor.name === vendorName);
};

/**
 * Selects vendors filtered by category.
 *
 * @param {object} state - The Redux state
 * @param {string} category - The category to filter by
 * @returns {Array<object>} Array of vendors matching the category
 */
export const selectVendorsByCategory = (state, category) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors) || !category) {
    return [];
  }
  return vendors.filter((vendor) => vendor.category === category);
};

/**
 * Selects vendors filtered by dependency risk level.
 *
 * @param {object} state - The Redux state
 * @param {string} riskLevel - The risk level to filter by ('High', 'Medium', 'Low')
 * @returns {Array<object>} Array of vendors matching the risk level
 */
export const selectVendorsByRisk = (state, riskLevel) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors) || !riskLevel) {
    return [];
  }
  return vendors.filter((vendor) => vendor.dependency_risk === riskLevel);
};

/**
 * Selects vendors that are over contract value.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors where annual spend exceeds contract value
 */
export const selectVendorsOverContract = (state) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.filter((vendor) => vendor.over_contract === true);
};

/**
 * Selects vendors that are under contract value.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors where annual spend is within contract value
 */
export const selectVendorsUnderContract = (state) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.filter((vendor) => vendor.over_contract === false);
};

/**
 * Selects vendors sorted by a specified field and order from local state.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors sorted by the current sortBy and sortOrder
 */
export const selectSortedVendors = (state) => {
  const vendors = state.vendor.vendors;
  const sortBy = state.vendor.sortBy;
  const sortOrder = state.vendor.sortOrder;

  if (!Array.isArray(vendors)) {
    return [];
  }

  return [...vendors].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      const comparison = aVal.localeCompare(bVal);
      return sortOrder === 'ASC' ? comparison : -comparison;
    }

    if (sortOrder === 'ASC') {
      return (aVal || 0) - (bVal || 0);
    }
    return (bVal || 0) - (aVal || 0);
  });
};

/**
 * Selects vendors filtered by the current local filter state (name and category).
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors matching the current filters
 */
export const selectFilteredVendors = (state) => {
  const vendors = state.vendor.vendors;
  const filterName = state.vendor.filterName;
  const filterCategory = state.vendor.filterCategory;

  if (!Array.isArray(vendors)) {
    return [];
  }

  let filtered = vendors;

  if (filterName) {
    const lowerFilter = filterName.toLowerCase();
    filtered = filtered.filter((vendor) =>
      vendor.name && vendor.name.toLowerCase().includes(lowerFilter)
    );
  }

  if (filterCategory) {
    filtered = filtered.filter((vendor) => vendor.category === filterCategory);
  }

  return filtered;
};

/**
 * Selects vendors sorted and filtered by the current local state.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendors sorted and filtered
 */
export const selectSortedAndFilteredVendors = (state) => {
  const filterName = state.vendor.filterName;
  const filterCategory = state.vendor.filterCategory;
  const sortBy = state.vendor.sortBy;
  const sortOrder = state.vendor.sortOrder;
  const vendors = state.vendor.vendors;

  if (!Array.isArray(vendors)) {
    return [];
  }

  let result = [...vendors];

  if (filterName) {
    const lowerFilter = filterName.toLowerCase();
    result = result.filter((vendor) =>
      vendor.name && vendor.name.toLowerCase().includes(lowerFilter)
    );
  }

  if (filterCategory) {
    result = result.filter((vendor) => vendor.category === filterCategory);
  }

  result.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (typeof aVal === 'string' && typeof bVal === 'string') {
      const comparison = aVal.localeCompare(bVal);
      return sortOrder === 'ASC' ? comparison : -comparison;
    }

    if (sortOrder === 'ASC') {
      return (aVal || 0) - (bVal || 0);
    }
    return (bVal || 0) - (aVal || 0);
  });

  return result;
};

/**
 * Selects vendor chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of vendor data points for chart rendering
 */
export const selectVendorChartData = (state) => {
  const vendors = state.vendor.vendors;
  if (!Array.isArray(vendors)) {
    return [];
  }
  return vendors.map((vendor) => ({
    name: vendor.name,
    annual_spend: vendor.annual_spend,
    contract_value: vendor.contract_value,
    spend_variance: vendor.spend_variance,
    spend_variance_pct: vendor.spend_variance_pct,
    utilization_pct: vendor.utilization_pct,
    spend_share_pct: vendor.spend_share_pct,
    dependency_risk: vendor.dependency_risk,
    category: vendor.category,
    over_contract: vendor.over_contract,
  }));
};

export default vendorSlice.reducer;