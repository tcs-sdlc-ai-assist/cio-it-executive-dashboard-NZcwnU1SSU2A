/**
 * API Endpoint Constants
 * CIO IT Executive Dashboard
 *
 * Centralized API endpoint mappings for all backend routes.
 * Uses NEXT_PUBLIC_API_URL as the base URL.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const API_ENDPOINTS = Object.freeze({
  HEALTH: `${API_BASE_URL}/health`,
  SCORECARD: `${API_BASE_URL}/scorecard`,
  FINANCIAL: `${API_BASE_URL}/financial`,
  LICENSES: `${API_BASE_URL}/licenses`,
  VENDORS: `${API_BASE_URL}/vendors`,
  SUPPLIERS: `${API_BASE_URL}/suppliers`,
  SUPPLIERS_TRENDS: `${API_BASE_URL}/suppliers/trends`,
  SUPPLIERS_SAVINGS: `${API_BASE_URL}/suppliers/savings`,
  TRANSFORMATION_MIDTERM: `${API_BASE_URL}/transformation/midterm`,
  TRANSFORMATION_PROGRAMS: `${API_BASE_URL}/transformation/programs`,
  TRANSFORMATION_BUDGET: `${API_BASE_URL}/transformation/budget`,
  MANPOWER: `${API_BASE_URL}/manpower`,
});

export { API_BASE_URL };

export default API_ENDPOINTS;