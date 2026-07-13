/**
 * Supplier Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching supplier data from the backend API.
 * Provides fetchSuppliers(category), fetchSupplierTrends(), and fetchSavingsTracker()
 * for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches supplier spend data from GET /api/suppliers.
 * Optionally filters by procurement category.
 *
 * @param {string|null} [category=null] - Optional procurement category to filter by
 * @returns {Promise<object>} Parsed supplier data containing summary, status breakdown, category breakdown, and suppliers array
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchSuppliers = async (category = null) => {
  const options = {};

  if (category !== null && category !== undefined) {
    options.params = { category };
  }

  const data = await fetchData(API_ENDPOINTS.SUPPLIERS, options);
  return data;
};

/**
 * Fetches supplier spend trends data from GET /api/suppliers/trends.
 *
 * @returns {Promise<object>} Parsed supplier trends data containing supplier count and monthly trend data
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchSupplierTrends = async () => {
  const data = await fetchData(API_ENDPOINTS.SUPPLIERS_TRENDS);
  return data;
};

/**
 * Fetches savings tracker data from GET /api/suppliers/savings.
 *
 * @returns {Promise<object>} Parsed savings data containing total savings, spend, percentages, and category breakdowns
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchSavingsTracker = async () => {
  const data = await fetchData(API_ENDPOINTS.SUPPLIERS_SAVINGS);
  return data;
};

const supplierService = {
  fetchSuppliers,
  fetchSupplierTrends,
  fetchSavingsTracker,
};

export default supplierService;