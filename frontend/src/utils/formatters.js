/**
 * Data Formatting Utilities
 * CIO IT Executive Dashboard
 *
 * Utility functions for formatting currency values, percentages,
 * dates, numbers, and variance calculations.
 */

/**
 * Formats a number as a currency string with abbreviations.
 * Examples: 1500000 -> "$1.5M", 500000 -> "$500K", 1200 -> "$1,200"
 *
 * @param {number} value - The numeric value to format
 * @param {object} [options] - Formatting options
 * @param {string} [options.prefix='$'] - Currency prefix symbol
 * @param {number} [options.decimals=1] - Number of decimal places for abbreviated values
 * @param {boolean} [options.abbreviate=true] - Whether to abbreviate large numbers
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value, options = {}) => {
  const {
    prefix = '$',
    decimals = 1,
    abbreviate = true,
  } = options;

  if (value === null || value === undefined || isNaN(value)) {
    return `${prefix}0`;
  }

  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abbreviate) {
    if (absValue >= 1e9) {
      const formatted = (absValue / 1e9).toFixed(decimals);
      return `${sign}${prefix}${parseFloat(formatted)}B`;
    }
    if (absValue >= 1e6) {
      const formatted = (absValue / 1e6).toFixed(decimals);
      return `${sign}${prefix}${parseFloat(formatted)}M`;
    }
    if (absValue >= 1e3) {
      const formatted = (absValue / 1e3).toFixed(decimals);
      return `${sign}${prefix}${parseFloat(formatted)}K`;
    }
  }

  return `${sign}${prefix}${absValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Formats a number as a full currency string without abbreviation.
 * Example: 1500000 -> "$1,500,000.00"
 *
 * @param {number} value - The numeric value to format
 * @param {object} [options] - Formatting options
 * @param {string} [options.prefix='$'] - Currency prefix symbol
 * @param {number} [options.decimals=2] - Number of decimal places
 * @returns {string} Formatted full currency string
 */
export const formatCurrencyFull = (value, options = {}) => {
  const {
    prefix = '$',
    decimals = 2,
  } = options;

  if (value === null || value === undefined || isNaN(value)) {
    return `${prefix}0.00`;
  }

  const sign = value < 0 ? '-' : '';
  const absValue = Math.abs(value);

  return `${sign}${prefix}${absValue.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

/**
 * Formats a number as a percentage string.
 * Example: 85.5 -> "85.5%", 0.855 -> "85.5%" (when isDecimal is true)
 *
 * @param {number} value - The numeric value to format
 * @param {object} [options] - Formatting options
 * @param {number} [options.decimals=1] - Number of decimal places
 * @param {boolean} [options.isDecimal=false] - Whether the value is a decimal (0-1) to be converted to percentage
 * @param {boolean} [options.showSign=false] - Whether to show + sign for positive values
 * @returns {string} Formatted percentage string
 */
export const formatPercentage = (value, options = {}) => {
  const {
    decimals = 1,
    isDecimal = false,
    showSign = false,
  } = options;

  if (value === null || value === undefined || isNaN(value)) {
    return '0%';
  }

  const pctValue = isDecimal ? value * 100 : value;
  const formatted = pctValue.toFixed(decimals);
  const sign = showSign && pctValue > 0 ? '+' : '';

  return `${sign}${formatted}%`;
};

/**
 * Formats a number with locale-aware thousand separators.
 * Example: 1500000 -> "1,500,000"
 *
 * @param {number} value - The numeric value to format
 * @param {object} [options] - Formatting options
 * @param {number} [options.decimals=0] - Number of decimal places
 * @returns {string} Formatted number string
 */
export const formatNumber = (value, options = {}) => {
  const {
    decimals = 0,
  } = options;

  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Formats a number with abbreviations (K, M, B).
 * Example: 1500000 -> "1.5M", 500 -> "500"
 *
 * @param {number} value - The numeric value to format
 * @param {number} [decimals=1] - Number of decimal places
 * @returns {string} Abbreviated number string
 */
export const formatNumberAbbreviated = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absValue >= 1e9) {
    return `${sign}${parseFloat((absValue / 1e9).toFixed(decimals))}B`;
  }
  if (absValue >= 1e6) {
    return `${sign}${parseFloat((absValue / 1e6).toFixed(decimals))}M`;
  }
  if (absValue >= 1e3) {
    return `${sign}${parseFloat((absValue / 1e3).toFixed(decimals))}K`;
  }

  return `${sign}${absValue}`;
};

/**
 * Formats a date string or Date object into a readable format.
 * Example: "2024-03-15" -> "Mar 15, 2024"
 *
 * @param {string|Date} dateValue - The date to format
 * @param {object} [options] - Formatting options
 * @param {string} [options.format='medium'] - Format style: 'short', 'medium', 'long'
 * @returns {string} Formatted date string
 */
export const formatDate = (dateValue, options = {}) => {
  const {
    format = 'medium',
  } = options;

  if (!dateValue) {
    return '';
  }

  let date;
  try {
    date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if (isNaN(date.getTime())) {
      return String(dateValue);
    }
  } catch (_err) {
    return String(dateValue);
  }

  const formatOptions = {
    short: { month: 'numeric', day: 'numeric', year: '2-digit' },
    medium: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { month: 'long', day: 'numeric', year: 'numeric' },
  };

  const selectedFormat = formatOptions[format] || formatOptions.medium;

  return date.toLocaleDateString('en-US', selectedFormat);
};

/**
 * Formats a month string (e.g., "2024-03") into a readable format.
 * Example: "2024-03" -> "Mar 2024"
 *
 * @param {string} monthStr - Month string in "YYYY-MM" format
 * @param {object} [options] - Formatting options
 * @param {boolean} [options.short=true] - Whether to use short month name
 * @returns {string} Formatted month string
 */
export const formatMonth = (monthStr, options = {}) => {
  const {
    short = true,
  } = options;

  if (!monthStr || typeof monthStr !== 'string') {
    return '';
  }

  const parts = monthStr.split('-');
  if (parts.length < 2) {
    return monthStr;
  }

  const year = parts[0];
  const monthIndex = parseInt(parts[1], 10) - 1;

  if (isNaN(monthIndex) || monthIndex < 0 || monthIndex > 11) {
    return monthStr;
  }

  const date = new Date(parseInt(year, 10), monthIndex, 1);
  const monthName = date.toLocaleDateString('en-US', {
    month: short ? 'short' : 'long',
  });

  return `${monthName} ${year}`;
};

/**
 * Computes the variance between two values.
 *
 * @param {number} actual - The actual value
 * @param {number} target - The target value
 * @returns {number} The variance (actual - target)
 */
export const computeVariance = (actual, target) => {
  if (actual === null || actual === undefined || isNaN(actual)) {
    return 0;
  }
  if (target === null || target === undefined || isNaN(target)) {
    return 0;
  }
  return Math.round((actual - target) * 100) / 100;
};

/**
 * Computes the variance percentage between two values.
 *
 * @param {number} actual - The actual value
 * @param {number} target - The target/base value
 * @returns {number} The variance percentage
 */
export const computeVariancePercentage = (actual, target) => {
  if (target === null || target === undefined || isNaN(target) || target === 0) {
    return 0;
  }
  if (actual === null || actual === undefined || isNaN(actual)) {
    return 0;
  }
  return Math.round(((actual - target) / target) * 10000) / 100;
};

/**
 * Formats a variance value with sign and optional currency prefix.
 * Example: 500000 -> "+$500K", -300000 -> "-$300K"
 *
 * @param {number} value - The variance value
 * @param {object} [options] - Formatting options
 * @param {boolean} [options.isCurrency=true] - Whether to format as currency
 * @param {boolean} [options.isPercentage=false] - Whether to format as percentage
 * @param {number} [options.decimals=1] - Number of decimal places
 * @returns {string} Formatted variance string
 */
export const formatVariance = (value, options = {}) => {
  const {
    isCurrency = true,
    isPercentage = false,
    decimals = 1,
  } = options;

  if (value === null || value === undefined || isNaN(value)) {
    return isCurrency ? '$0' : '0';
  }

  if (isPercentage) {
    return formatPercentage(value, { decimals, showSign: true });
  }

  if (isCurrency) {
    const sign = value > 0 ? '+' : '';
    const formatted = formatCurrency(value, { decimals });
    return value > 0 ? `+${formatted}` : formatted;
  }

  const sign = value > 0 ? '+' : '';
  return `${sign}${formatNumber(value, { decimals })}`;
};

/**
 * Formats a headcount number.
 * Example: 185 -> "185", 1500 -> "1,500"
 *
 * @param {number} value - The headcount value
 * @returns {string} Formatted headcount string
 */
export const formatHeadcount = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return Math.round(value).toLocaleString('en-US');
};

/**
 * Formats a cost-per-head value.
 * Example: 100000 -> "$100K/head"
 *
 * @param {number} value - The cost per head value
 * @returns {string} Formatted cost per head string
 */
export const formatCostPerHead = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '$0/head';
  }
  return `${formatCurrency(value)}/head`;
};

/**
 * Returns a human-readable label for a RAG status.
 *
 * @param {string} status - The RAG status ('Green', 'Amber', 'Red')
 * @returns {string} Human-readable label
 */
export const formatRagStatus = (status) => {
  const labels = {
    Green: 'On Track',
    Amber: 'At Risk',
    Red: 'Critical',
  };
  return labels[status] || status || 'Unknown';
};

/**
 * Returns a human-readable label for a trend direction.
 *
 * @param {string} trend - The trend direction ('improving', 'stable', 'declining')
 * @returns {string} Human-readable label with arrow indicator
 */
export const formatTrend = (trend) => {
  const labels = {
    improving: '↑ Improving',
    stable: '→ Stable',
    declining: '↓ Declining',
    increasing: '↑ Increasing',
    decreasing: '↓ Decreasing',
  };
  return labels[trend] || trend || 'Unknown';
};

/**
 * Formats a YoY change value with direction indicator.
 * Example: 5.2 -> "+5.2% YoY", -1.2 -> "-1.2% YoY"
 *
 * @param {number} value - The YoY change percentage
 * @returns {string} Formatted YoY change string
 */
export const formatYoYChange = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0% YoY';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}% YoY`;
};

/**
 * Clamps a value between a minimum and maximum.
 *
 * @param {number} value - The value to clamp
 * @param {number} [min=0] - Minimum value
 * @param {number} [max=100] - Maximum value
 * @returns {number} Clamped value
 */
export const clampValue = (value, min = 0, max = 100) => {
  if (value === null || value === undefined || isNaN(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
};