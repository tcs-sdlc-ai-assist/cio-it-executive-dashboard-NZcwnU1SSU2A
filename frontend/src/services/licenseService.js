/**
 * License Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching license data from the backend API.
 * Provides fetchLicenseSpend() for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches license spend data from GET /api/licenses.
 *
 * @returns {Promise<object>} Parsed license data containing vendor costs, percentages, and YoY changes
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchLicenseSpend = async () => {
  const data = await fetchData(API_ENDPOINTS.LICENSES);
  return data;
};

const licenseService = {
  fetchLicenseSpend,
};

export default licenseService;