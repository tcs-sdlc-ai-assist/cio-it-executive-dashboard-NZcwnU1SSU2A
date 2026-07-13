/**
 * Vendor Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching vendor data from the backend API.
 * Provides fetchVendors(params) for use by Redux async thunks.
 * Supports sortBy, order, filter, category, and limit query parameters.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches vendor spend data from GET /api/vendors.
 *
 * @param {object} [params] - Optional query parameters
 * @param {string} [params.sortBy] - Field to sort by (e.g., 'annual_spend', 'name', 'contract_value')
 * @param {string} [params.order] - Sort order ('ASC' or 'DESC')
 * @param {string} [params.filter] - Filter vendors by name (partial match)
 * @param {string} [params.category] - Filter vendors by category
 * @param {number} [params.limit] - Maximum number of vendors to return
 * @returns {Promise<object>} Parsed vendor data containing summary, risk breakdown, category breakdown, and vendors array
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchVendors = async (params = {}) => {
  const queryParams = {};

  if (params.sortBy !== null && params.sortBy !== undefined) {
    queryParams.sortBy = params.sortBy;
  }
  if (params.order !== null && params.order !== undefined) {
    queryParams.order = params.order;
  }
  if (params.filter !== null && params.filter !== undefined) {
    queryParams.filter = params.filter;
  }
  if (params.category !== null && params.category !== undefined) {
    queryParams.category = params.category;
  }
  if (params.limit !== null && params.limit !== undefined) {
    queryParams.limit = params.limit;
  }

  const hasParams = Object.keys(queryParams).length > 0;

  const data = await fetchData(API_ENDPOINTS.VENDORS, hasParams ? { params: queryParams } : {});
  return data;
};

const vendorService = {
  fetchVendors,
};

export default vendorService;