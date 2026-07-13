import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchSuppliers, fetchSupplierTrends, fetchSavingsTracker } from '../services/supplierService';

/**
 * Async thunk to fetch supplier spend data from the backend API.
 * Calls supplierService.fetchSuppliers() with optional category filter and returns the parsed data.
 *
 * @param {string|null} [category=null] - Optional procurement category to filter by
 */
export const fetchSupplierData = createAsyncThunk(
  'supplier/fetchSupplierData',
  async (category = null, { rejectWithValue }) => {
    try {
      const data = await fetchSuppliers(category);
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch supplier data');
    }
  }
);

/**
 * Async thunk to fetch supplier spend trends data from the backend API.
 * Calls supplierService.fetchSupplierTrends() and returns the parsed data.
 */
export const fetchSupplierTrendsData = createAsyncThunk(
  'supplier/fetchSupplierTrendsData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchSupplierTrends();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch supplier trends data');
    }
  }
);

/**
 * Async thunk to fetch savings tracker data from the backend API.
 * Calls supplierService.fetchSavingsTracker() and returns the parsed data.
 */
export const fetchSavingsTrackerData = createAsyncThunk(
  'supplier/fetchSavingsTrackerData',
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchSavingsTracker();
      return data;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to fetch savings tracker data');
    }
  }
);

const initialState = {
  data: null,
  totalSpend: 0,
  totalSavings: 0,
  supplierCount: 0,
  byStatus: [],
  byCategory: [],
  suppliers: [],
  filterCategory: '',
  trendsData: null,
  trendsSupplierCount: 0,
  trendsSuppliers: [],
  savingsData: null,
  savingsTotalSavings: 0,
  savingsTotalSpend: 0,
  savingsPercentage: 0,
  savingsByCategory: [],
  savingsTopSavers: [],
  savingsSuppliers: [],
  loading: false,
  trendsLoading: false,
  savingsLoading: false,
  error: null,
  trendsError: null,
  savingsError: null,
};

const supplierSlice = createSlice({
  name: 'supplier',
  initialState,
  reducers: {
    clearSupplierError: (state) => {
      state.error = null;
    },
    clearTrendsError: (state) => {
      state.trendsError = null;
    },
    clearSavingsError: (state) => {
      state.savingsError = null;
    },
    resetSupplier: () => initialState,
    setFilterCategory: (state, action) => {
      state.filterCategory = action.payload;
    },
    clearFilterCategory: (state) => {
      state.filterCategory = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchSupplierData
      .addCase(fetchSupplierData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSupplierData.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.data = action.payload;
        state.totalSpend = action.payload.totalSpend || 0;
        state.totalSavings = action.payload.totalSavings || 0;
        state.supplierCount = action.payload.supplierCount || 0;
        state.byStatus = action.payload.byStatus || [];
        state.byCategory = action.payload.byCategory || [];
        state.suppliers = action.payload.suppliers || [];
      })
      .addCase(fetchSupplierData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch supplier data';
      })
      // fetchSupplierTrendsData
      .addCase(fetchSupplierTrendsData.pending, (state) => {
        state.trendsLoading = true;
        state.trendsError = null;
      })
      .addCase(fetchSupplierTrendsData.fulfilled, (state, action) => {
        state.trendsLoading = false;
        state.trendsError = null;
        state.trendsData = action.payload;
        state.trendsSupplierCount = action.payload.supplierCount || 0;
        state.trendsSuppliers = action.payload.suppliers || [];
      })
      .addCase(fetchSupplierTrendsData.rejected, (state, action) => {
        state.trendsLoading = false;
        state.trendsError = action.payload || 'Failed to fetch supplier trends data';
      })
      // fetchSavingsTrackerData
      .addCase(fetchSavingsTrackerData.pending, (state) => {
        state.savingsLoading = true;
        state.savingsError = null;
      })
      .addCase(fetchSavingsTrackerData.fulfilled, (state, action) => {
        state.savingsLoading = false;
        state.savingsError = null;
        state.savingsData = action.payload;
        state.savingsTotalSavings = action.payload.totalSavings || 0;
        state.savingsTotalSpend = action.payload.totalSpend || 0;
        state.savingsPercentage = action.payload.savingsPercentage || 0;
        state.savingsByCategory = action.payload.byCategory || [];
        state.savingsTopSavers = action.payload.topSavers || [];
        state.savingsSuppliers = action.payload.suppliers || [];
      })
      .addCase(fetchSavingsTrackerData.rejected, (state, action) => {
        state.savingsLoading = false;
        state.savingsError = action.payload || 'Failed to fetch savings tracker data';
      });
  },
});

export const {
  clearSupplierError,
  clearTrendsError,
  clearSavingsError,
  resetSupplier,
  setFilterCategory,
  clearFilterCategory,
} = supplierSlice.actions;

// Selectors — Supplier Spend
export const selectSupplierData = (state) => state.supplier.data;
export const selectSupplierTotalSpend = (state) => state.supplier.totalSpend;
export const selectSupplierTotalSavings = (state) => state.supplier.totalSavings;
export const selectSupplierCount = (state) => state.supplier.supplierCount;
export const selectSupplierByStatus = (state) => state.supplier.byStatus;
export const selectSupplierByCategory = (state) => state.supplier.byCategory;
export const selectSuppliers = (state) => state.supplier.suppliers;
export const selectSupplierFilterCategory = (state) => state.supplier.filterCategory;
export const selectSupplierLoading = (state) => state.supplier.loading;
export const selectSupplierError = (state) => state.supplier.error;

// Selectors — Supplier Trends
export const selectSupplierTrendsData = (state) => state.supplier.trendsData;
export const selectSupplierTrendsSupplierCount = (state) => state.supplier.trendsSupplierCount;
export const selectSupplierTrendsSuppliers = (state) => state.supplier.trendsSuppliers;
export const selectSupplierTrendsLoading = (state) => state.supplier.trendsLoading;
export const selectSupplierTrendsError = (state) => state.supplier.trendsError;

// Selectors — Savings Tracker
export const selectSavingsData = (state) => state.supplier.savingsData;
export const selectSavingsTotalSavings = (state) => state.supplier.savingsTotalSavings;
export const selectSavingsTotalSpend = (state) => state.supplier.savingsTotalSpend;
export const selectSavingsPercentage = (state) => state.supplier.savingsPercentage;
export const selectSavingsByCategory = (state) => state.supplier.savingsByCategory;
export const selectSavingsTopSavers = (state) => state.supplier.savingsTopSavers;
export const selectSavingsSuppliers = (state) => state.supplier.savingsSuppliers;
export const selectSavingsLoading = (state) => state.supplier.savingsLoading;
export const selectSavingsError = (state) => state.supplier.savingsError;

/**
 * Selects a single supplier by its name.
 *
 * @param {object} state - The Redux state
 * @param {string} supplierName - The supplier name to find
 * @returns {object|undefined} The matching supplier object or undefined
 */
export const selectSupplierByName = (state, supplierName) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers) || !supplierName) {
    return undefined;
  }
  return suppliers.find((supplier) => supplier.name === supplierName);
};

/**
 * Selects suppliers filtered by procurement category.
 *
 * @param {object} state - The Redux state
 * @param {string} category - The procurement category to filter by
 * @returns {Array<object>} Array of suppliers matching the category
 */
export const selectSuppliersByProcurementCategory = (state, category) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers) || !category) {
    return [];
  }
  return suppliers.filter((supplier) => supplier.procurement_category === category);
};

/**
 * Selects suppliers filtered by contract status.
 *
 * @param {object} state - The Redux state
 * @param {string} status - The contract status to filter by
 * @returns {Array<object>} Array of suppliers matching the contract status
 */
export const selectSuppliersByContractStatus = (state, status) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers) || !status) {
    return [];
  }
  return suppliers.filter((supplier) => supplier.contract_status === status);
};

/**
 * Selects suppliers filtered by the current local filter category state.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of suppliers matching the current filter category
 */
export const selectFilteredSuppliers = (state) => {
  const suppliers = state.supplier.suppliers;
  const filterCategory = state.supplier.filterCategory;

  if (!Array.isArray(suppliers)) {
    return [];
  }

  if (!filterCategory) {
    return suppliers;
  }

  return suppliers.filter((supplier) => supplier.procurement_category === filterCategory);
};

/**
 * Selects suppliers sorted by spend in descending order.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of suppliers sorted by spend descending
 */
export const selectSuppliersSortedBySpend = (state) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers)) {
    return [];
  }
  return [...suppliers].sort((a, b) => b.spend - a.spend);
};

/**
 * Selects the top N suppliers sorted by spend descending.
 *
 * @param {object} state - The Redux state
 * @param {number} [limit=5] - Maximum number of suppliers to return
 * @returns {Array<object>} Array of top suppliers sorted by spend
 */
export const selectTopSuppliers = (state, limit = 5) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers)) {
    return [];
  }
  return [...suppliers]
    .sort((a, b) => b.spend - a.spend)
    .slice(0, limit);
};

/**
 * Selects supplier chart data formatted for visualization.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of supplier data points for chart rendering
 */
export const selectSupplierChartData = (state) => {
  const suppliers = state.supplier.suppliers;
  if (!Array.isArray(suppliers)) {
    return [];
  }
  return suppliers.map((supplier) => ({
    name: supplier.name,
    spend: supplier.spend,
    procurement_category: supplier.procurement_category,
    contract_status: supplier.contract_status,
    savings_delivered: supplier.savings_delivered,
    spend_share_pct: supplier.spend_share_pct,
    savings_pct: supplier.savings_pct,
  }));
};

/**
 * Selects trend data for a specific supplier by supplier_id.
 *
 * @param {object} state - The Redux state
 * @param {number} supplierId - The supplier ID to find trends for
 * @returns {object|undefined} The matching supplier trend object or undefined
 */
export const selectTrendBySupplierId = (state, supplierId) => {
  const trendsSuppliers = state.supplier.trendsSuppliers;
  if (!Array.isArray(trendsSuppliers) || supplierId === null || supplierId === undefined) {
    return undefined;
  }
  return trendsSuppliers.find((supplier) => supplier.supplier_id === supplierId);
};

/**
 * Selects savings data formatted for chart rendering.
 *
 * @param {object} state - The Redux state
 * @returns {Array<object>} Array of savings category data points for chart rendering
 */
export const selectSavingsChartData = (state) => {
  const savingsByCategory = state.supplier.savingsByCategory;
  if (!Array.isArray(savingsByCategory)) {
    return [];
  }
  return savingsByCategory.map((cat) => ({
    procurement_category: cat.procurement_category,
    total_spend: cat.total_spend,
    total_savings: cat.total_savings,
    savings_pct: cat.savings_pct,
  }));
};

/**
 * Selects whether any supplier data is currently loading.
 *
 * @param {object} state - The Redux state
 * @returns {boolean} True if any supplier-related data is loading
 */
export const selectSupplierAnyLoading = (state) => {
  return state.supplier.loading || state.supplier.trendsLoading || state.supplier.savingsLoading;
};

/**
 * Selects whether any supplier-related error exists.
 *
 * @param {object} state - The Redux state
 * @returns {string|null} The first non-null error message, or null if no errors
 */
export const selectSupplierAnyError = (state) => {
  return state.supplier.error || state.supplier.trendsError || state.supplier.savingsError || null;
};

export default supplierSlice.reducer;