/**
 * Manpower Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching manpower data from the backend API.
 * Provides fetchManpowerCost() for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches manpower cost data from GET /api/manpower.
 *
 * @returns {Promise<object>} Parsed manpower data containing workforce cost breakdown by type, location, and detailed breakdown
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchManpowerCost = async () => {
  const data = await fetchData(API_ENDPOINTS.MANPOWER);
  return data;
};

const manpowerService = {
  fetchManpowerCost,
};

export default manpowerService;