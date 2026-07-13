/**
 * Financial Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching financial data from the backend API.
 * Provides fetchFinancialOverview() for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches financial overview data from GET /api/financial.
 *
 * @returns {Promise<object>} Parsed financial data containing summary, categories, budgetVsActual, and runVsChange
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchFinancialOverview = async () => {
  const data = await fetchData(API_ENDPOINTS.FINANCIAL);
  return data;
};

const financialService = {
  fetchFinancialOverview,
};

export default financialService;