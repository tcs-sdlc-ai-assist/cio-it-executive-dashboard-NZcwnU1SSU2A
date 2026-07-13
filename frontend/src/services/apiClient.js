/**
 * Centralized API Client
 * CIO IT Executive Dashboard
 *
 * Provides a centralized fetch-based API client with base URL configuration,
 * error handling, JSON parsing, and request timeout support.
 */

import { API_BASE_URL } from '../constants/apiEndpoints';

/**
 * Default request timeout in milliseconds.
 * @type {number}
 */
const DEFAULT_TIMEOUT = 15000;

/**
 * Structured error class for API errors.
 */
export class ApiError extends Error {
  /**
   * @param {string} message - Error message
   * @param {number} status - HTTP status code (0 for network errors)
   * @param {object|null} data - Response data if available
   */
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Creates an AbortController with a timeout.
 *
 * @param {number} timeoutMs - Timeout in milliseconds
 * @returns {{ controller: AbortController, timeoutId: number }} Controller and timeout ID
 */
const createTimeoutController = (timeoutMs) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  return { controller, timeoutId };
};

/**
 * Parses a fetch Response as JSON, handling non-OK responses.
 *
 * @param {Response} response - The fetch Response object
 * @returns {Promise<object>} Parsed JSON data
 * @throws {ApiError} If the response is not OK
 */
const parseResponse = async (response) => {
  let data = null;

  try {
    data = await response.json();
  } catch (_err) {
    // Response body is not valid JSON
    data = null;
  }

  if (!response.ok) {
    const message = (data && data.message)
      ? data.message
      : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
};

/**
 * Builds a full URL from a path or absolute URL.
 *
 * @param {string} url - The URL or path to resolve
 * @returns {string} The full URL
 */
const resolveUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return API_BASE_URL;
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const path = url.startsWith('/') ? url : `/${url}`;

  return `${base}${path}`;
};

/**
 * Performs a GET request to the specified URL.
 *
 * @param {string} url - The URL or path to fetch (relative to API_BASE_URL or absolute)
 * @param {object} [options] - Request options
 * @param {number} [options.timeout] - Request timeout in milliseconds
 * @param {object} [options.headers] - Additional request headers
 * @param {object} [options.params] - Query parameters to append to the URL
 * @returns {Promise<object>} Parsed JSON response data
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const get = async (url, options = {}) => {
  const {
    timeout = DEFAULT_TIMEOUT,
    headers = {},
    params = null,
  } = options;

  let fullUrl = resolveUrl(url);

  if (params && typeof params === 'object') {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      const separator = fullUrl.includes('?') ? '&' : '?';
      fullUrl = `${fullUrl}${separator}${queryString}`;
    }
  }

  const { controller, timeoutId } = createTimeoutController(timeout);

  try {
    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    return await parseResponse(response);
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof ApiError) {
      throw err;
    }

    if (err.name === 'AbortError') {
      throw new ApiError(
        `Request timed out after ${timeout}ms`,
        0,
        null
      );
    }

    throw new ApiError(
      err.message || 'Network error occurred',
      0,
      null
    );
  }
};

/**
 * Performs a POST request to the specified URL.
 *
 * @param {string} url - The URL or path to fetch (relative to API_BASE_URL or absolute)
 * @param {object} [body] - Request body to send as JSON
 * @param {object} [options] - Request options
 * @param {number} [options.timeout] - Request timeout in milliseconds
 * @param {object} [options.headers] - Additional request headers
 * @returns {Promise<object>} Parsed JSON response data
 * @throws {ApiError} On network error, timeout, or non-OK response
 */
export const post = async (url, body = null, options = {}) => {
  const {
    timeout = DEFAULT_TIMEOUT,
    headers = {},
  } = options;

  const fullUrl = resolveUrl(url);
  const { controller, timeoutId } = createTimeoutController(timeout);

  try {
    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    return await parseResponse(response);
  } catch (err) {
    clearTimeout(timeoutId);

    if (err instanceof ApiError) {
      throw err;
    }

    if (err.name === 'AbortError') {
      throw new ApiError(
        `Request timed out after ${timeout}ms`,
        0,
        null
      );
    }

    throw new ApiError(
      err.message || 'Network error occurred',
      0,
      null
    );
  }
};

/**
 * Fetches data from an API endpoint and returns the data property from the response.
 * Expects the backend response format: { success: boolean, data: object }
 *
 * @param {string} url - The URL or path to fetch
 * @param {object} [options] - Request options passed to get()
 * @returns {Promise<object>} The data property from the response
 * @throws {ApiError} On network error, timeout, non-OK response, or unsuccessful response
 */
export const fetchData = async (url, options = {}) => {
  const response = await get(url, options);

  if (response && response.success === false) {
    const message = response.message || response.error || 'Request was not successful';
    throw new ApiError(message, 0, response);
  }

  if (response && response.data !== undefined) {
    return response.data;
  }

  return response;
};

const apiClient = {
  get,
  post,
  fetchData,
  ApiError,
};

export default apiClient;