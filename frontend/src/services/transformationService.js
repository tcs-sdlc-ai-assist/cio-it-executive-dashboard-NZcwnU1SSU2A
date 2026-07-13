/**
 * Transformation Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching transformation data from the backend API.
 * Provides fetchMidTermPlan(), fetchTopPrograms(limit), and fetchBudgetProgress()
 * for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches mid-term plan data from GET /api/transformation/midterm.
 *
 * @returns {Promise<object>} Parsed mid-term plan data containing strategic goals, progress summaries, and pillar breakdowns
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchMidTermPlan = async () => {
  const data = await fetchData(API_ENDPOINTS.TRANSFORMATION_MIDTERM);
  return data;
};

/**
 * Fetches top transformation programs from GET /api/transformation/programs.
 * Optionally limits the number of programs returned.
 *
 * @param {number|null} [limit=null] - Optional maximum number of programs to return
 * @returns {Promise<object>} Parsed transformation programs data containing budget summaries, RAG status, and program details
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchTopPrograms = async (limit = null) => {
  const options = {};

  if (limit !== null && limit !== undefined) {
    options.params = { limit };
  }

  const data = await fetchData(API_ENDPOINTS.TRANSFORMATION_PROGRAMS, options);
  return data;
};

/**
 * Fetches transformation budget progress data from GET /api/transformation/budget.
 *
 * @returns {Promise<object>} Parsed budget progress data containing approved budgets, actual spend, forecasts, and variance details
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchBudgetProgress = async () => {
  const data = await fetchData(API_ENDPOINTS.TRANSFORMATION_BUDGET);
  return data;
};

const transformationService = {
  fetchMidTermPlan,
  fetchTopPrograms,
  fetchBudgetProgress,
};

export default transformationService;