/**
 * Scorecard Service
 * CIO IT Executive Dashboard
 *
 * Frontend service for fetching scorecard data from the backend API.
 * Provides fetchScorecard() for use by Redux async thunks.
 */

import { fetchData } from './apiClient';
import { API_ENDPOINTS } from '../constants/apiEndpoints';

/**
 * Fetches scorecard metrics from GET /api/scorecard.
 *
 * @returns {Promise<object>} Parsed scorecard data containing metrics array and summary counts
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const fetchScorecard = async () => {
  const data = await fetchData(API_ENDPOINTS.SCORECARD);
  return data;
};

const scorecardService = {
  fetchScorecard,
};

export default scorecardService;