/**
 * Accessibility Utility Functions
 * CIO IT Executive Dashboard
 *
 * Utility functions for generating ARIA labels for chart data points,
 * screen-reader-friendly text for RAG statuses, focus trap helpers,
 * and contrast ratio validation utilities.
 */

import { RAG_STATUS } from '../constants/enums';
import { formatCurrency, formatPercentage, formatNumber } from './formatters';

/**
 * Maps RAG status values to screen-reader-friendly descriptions.
 */
const RAG_SR_LABELS = Object.freeze({
  [RAG_STATUS.GREEN]: 'Status: Green — On Track',
  [RAG_STATUS.AMBER]: 'Status: Amber — At Risk',
  [RAG_STATUS.RED]: 'Status: Red — Critical',
});

/**
 * Returns a screen-reader-friendly text description for a RAG status.
 *
 * @param {string} status - The RAG status ('Green', 'Amber', or 'Red')
 * @returns {string} Screen-reader-friendly description
 */
export const getScreenReaderRagStatus = (status) => {
  if (!status || typeof status !== 'string') {
    return 'Status: Unknown';
  }
  return RAG_SR_LABELS[status] || `Status: ${status}`;
};

/**
 * Generates an ARIA label for a chart data point with a currency value.
 *
 * @param {string} label - The data point label (e.g., category name)
 * @param {number} value - The numeric value
 * @param {object} [options] - Options for formatting
 * @param {boolean} [options.isCurrency=true] - Whether the value is a currency amount
 * @param {boolean} [options.isPercentage=false] - Whether the value is a percentage
 * @param {string} [options.suffix=''] - Optional suffix text
 * @returns {string} ARIA label string
 */
export const generateChartAriaLabel = (label, value, options = {}) => {
  const {
    isCurrency = true,
    isPercentage = false,
    suffix = '',
  } = options;

  if (!label && (value === null || value === undefined)) {
    return 'Data point';
  }

  const safeLabel = label || 'Unknown';

  if (value === null || value === undefined || isNaN(value)) {
    return `${safeLabel}: no data${suffix ? `, ${suffix}` : ''}`;
  }

  let formattedValue;
  if (isPercentage) {
    formattedValue = formatPercentage(value);
  } else if (isCurrency) {
    formattedValue = formatCurrency(value);
  } else {
    formattedValue = formatNumber(value);
  }

  return `${safeLabel}: ${formattedValue}${suffix ? `, ${suffix}` : ''}`;
};

/**
 * Generates an ARIA label for a bar chart segment with budget vs actuals.
 *
 * @param {string} category - The category name
 * @param {number} budget - The budget value
 * @param {number} actuals - The actuals value
 * @param {number} [variance] - The variance value
 * @returns {string} ARIA label string
 */
export const generateBudgetVsActualAriaLabel = (category, budget, actuals, variance) => {
  const safeCategory = category || 'Unknown category';
  const budgetStr = formatCurrency(budget);
  const actualsStr = formatCurrency(actuals);

  let label = `${safeCategory}: Budget ${budgetStr}, Actuals ${actualsStr}`;

  if (variance !== null && variance !== undefined && !isNaN(variance)) {
    const varianceStr = formatCurrency(variance);
    const direction = variance >= 0 ? 'under budget' : 'over budget';
    label += `, Variance ${varianceStr} (${direction})`;
  }

  return label;
};

/**
 * Generates an ARIA label for a scorecard metric.
 *
 * @param {object} metric - The metric object
 * @param {string} metric.metric_name - The metric name
 * @param {number} metric.value - The current value
 * @param {number} metric.target - The target value
 * @param {string} metric.rag_status - The RAG status
 * @param {string} metric.trend - The trend direction
 * @returns {string} ARIA label string
 */
export const generateScorecardAriaLabel = (metric) => {
  if (!metric || typeof metric !== 'object') {
    return 'Scorecard metric: no data';
  }

  const name = metric.metric_name || 'Unknown metric';
  const value = metric.value !== null && metric.value !== undefined && !isNaN(metric.value)
    ? metric.value
    : 'N/A';
  const target = metric.target !== null && metric.target !== undefined && !isNaN(metric.target)
    ? metric.target
    : 'N/A';
  const ragText = getScreenReaderRagStatus(metric.rag_status);
  const trend = metric.trend || 'unknown';

  return `${name}: Value ${value}, Target ${target}. ${ragText}. Trend: ${trend}`;
};

/**
 * Generates an ARIA label for a pie/donut chart slice.
 *
 * @param {string} label - The slice label
 * @param {number} value - The slice value
 * @param {number} percentage - The percentage of total
 * @param {object} [options] - Options for formatting
 * @param {boolean} [options.isCurrency=true] - Whether the value is a currency amount
 * @returns {string} ARIA label string
 */
export const generatePieSliceAriaLabel = (label, value, percentage, options = {}) => {
  const { isCurrency = true } = options;

  const safeLabel = label || 'Unknown';

  const formattedValue = (value !== null && value !== undefined && !isNaN(value))
    ? (isCurrency ? formatCurrency(value) : formatNumber(value))
    : 'no data';

  const formattedPct = (percentage !== null && percentage !== undefined && !isNaN(percentage))
    ? formatPercentage(percentage)
    : '';

  if (formattedPct) {
    return `${safeLabel}: ${formattedValue}, ${formattedPct} of total`;
  }

  return `${safeLabel}: ${formattedValue}`;
};

/**
 * Generates a summary ARIA label for a chart.
 *
 * @param {string} chartTitle - The chart title
 * @param {number} dataPointCount - Number of data points
 * @param {string} [chartType='chart'] - The type of chart (e.g., 'bar chart', 'pie chart')
 * @returns {string} ARIA label string
 */
export const generateChartSummaryAriaLabel = (chartTitle, dataPointCount, chartType = 'chart') => {
  const safeTitle = chartTitle || 'Untitled';
  const count = (dataPointCount !== null && dataPointCount !== undefined && !isNaN(dataPointCount))
    ? dataPointCount
    : 0;

  return `${safeTitle} ${chartType} with ${count} data point${count !== 1 ? 's' : ''}`;
};

/**
 * Generates an ARIA label for a trend indicator.
 *
 * @param {string} trend - The trend direction ('improving', 'stable', 'declining', 'increasing', 'decreasing')
 * @returns {string} Screen-reader-friendly trend description
 */
export const getScreenReaderTrend = (trend) => {
  const trendLabels = {
    improving: 'Trend: Improving',
    stable: 'Trend: Stable',
    declining: 'Trend: Declining',
    increasing: 'Trend: Increasing',
    decreasing: 'Trend: Decreasing',
  };

  if (!trend || typeof trend !== 'string') {
    return 'Trend: Unknown';
  }

  return trendLabels[trend.toLowerCase()] || `Trend: ${trend}`;
};

/**
 * Computes the relative luminance of an sRGB color channel value.
 *
 * @param {number} channelValue - The sRGB channel value (0-255)
 * @returns {number} The linearized channel value
 */
const linearizeChannel = (channelValue) => {
  const sRGB = channelValue / 255;
  if (sRGB <= 0.03928) {
    return sRGB / 12.92;
  }
  return Math.pow((sRGB + 0.055) / 1.055, 2.4);
};

/**
 * Parses a hex color string into RGB components.
 *
 * @param {string} hex - The hex color string (e.g., '#C4161C' or '#FFF')
 * @returns {object|null} Object with r, g, b properties (0-255) or null if invalid
 */
export const parseHexColor = (hex) => {
  if (!hex || typeof hex !== 'string') {
    return null;
  }

  const cleaned = hex.replace(/^#/, '');

  let r, g, b;

  if (cleaned.length === 3) {
    r = parseInt(cleaned[0] + cleaned[0], 16);
    g = parseInt(cleaned[1] + cleaned[1], 16);
    b = parseInt(cleaned[2] + cleaned[2], 16);
  } else if (cleaned.length === 6) {
    r = parseInt(cleaned.substring(0, 2), 16);
    g = parseInt(cleaned.substring(2, 4), 16);
    b = parseInt(cleaned.substring(4, 6), 16);
  } else {
    return null;
  }

  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return null;
  }

  return { r, g, b };
};

/**
 * Computes the relative luminance of a color per WCAG 2.1 definition.
 * Formula: L = 0.2126 * R + 0.7152 * G + 0.0722 * B
 *
 * @param {string} hexColor - The hex color string
 * @returns {number} The relative luminance (0-1)
 */
export const getRelativeLuminance = (hexColor) => {
  const rgb = parseHexColor(hexColor);
  if (!rgb) {
    return 0;
  }

  const rLinear = linearizeChannel(rgb.r);
  const gLinear = linearizeChannel(rgb.g);
  const bLinear = linearizeChannel(rgb.b);

  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
};

/**
 * Computes the contrast ratio between two colors per WCAG 2.1.
 * Formula: (L1 + 0.05) / (L2 + 0.05) where L1 is the lighter color.
 *
 * @param {string} foreground - The foreground hex color
 * @param {string} background - The background hex color
 * @returns {number} The contrast ratio (1-21), rounded to 2 decimal places
 */
export const getContrastRatio = (foreground, background) => {
  const lumFg = getRelativeLuminance(foreground);
  const lumBg = getRelativeLuminance(background);

  const lighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);

  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
};

/**
 * Checks if a foreground/background color combination meets WCAG AA contrast requirements.
 * WCAG AA requires a contrast ratio of at least 4.5:1 for normal text
 * and 3:1 for large text (18pt+ or 14pt+ bold).
 *
 * @param {string} foreground - The foreground hex color
 * @param {string} background - The background hex color
 * @param {object} [options] - Options
 * @param {boolean} [options.isLargeText=false] - Whether the text is large (18pt+ or 14pt+ bold)
 * @returns {boolean} True if the contrast meets WCAG AA requirements
 */
export const meetsWcagAA = (foreground, background, options = {}) => {
  const { isLargeText = false } = options;
  const ratio = getContrastRatio(foreground, background);
  const threshold = isLargeText ? 3 : 4.5;
  return ratio >= threshold;
};

/**
 * Checks if a foreground/background color combination meets WCAG AAA contrast requirements.
 * WCAG AAA requires a contrast ratio of at least 7:1 for normal text
 * and 4.5:1 for large text.
 *
 * @param {string} foreground - The foreground hex color
 * @param {string} background - The background hex color
 * @param {object} [options] - Options
 * @param {boolean} [options.isLargeText=false] - Whether the text is large
 * @returns {boolean} True if the contrast meets WCAG AAA requirements
 */
export const meetsWcagAAA = (foreground, background, options = {}) => {
  const { isLargeText = false } = options;
  const ratio = getContrastRatio(foreground, background);
  const threshold = isLargeText ? 4.5 : 7;
  return ratio >= threshold;
};

/**
 * Returns all focusable elements within a container element.
 *
 * @param {HTMLElement} container - The container DOM element
 * @returns {Array<HTMLElement>} Array of focusable elements
 */
export const getFocusableElements = (container) => {
  if (!container || typeof container.querySelectorAll !== 'function') {
    return [];
  }

  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
  ].join(', ');

  const elements = Array.from(container.querySelectorAll(focusableSelectors));

  return elements.filter((el) => {
    return el.offsetParent !== null || el.getClientRects().length > 0;
  });
};

/**
 * Creates a focus trap within a container element.
 * Returns an object with activate and deactivate methods.
 *
 * @param {HTMLElement} container - The container DOM element to trap focus within
 * @param {object} [options] - Options
 * @param {boolean} [options.initialFocus=true] - Whether to focus the first focusable element on activation
 * @param {boolean} [options.returnFocus=true] - Whether to return focus to the previously focused element on deactivation
 * @returns {object} Focus trap controller with activate() and deactivate() methods
 */
export const createFocusTrap = (container, options = {}) => {
  const {
    initialFocus = true,
    returnFocus = true,
  } = options;

  let previouslyFocusedElement = null;
  let isActive = false;

  const handleKeyDown = (event) => {
    if (event.key !== 'Tab' || !isActive) {
      return;
    }

    const focusableElements = getFocusableElements(container);

    if (focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  };

  const activate = () => {
    if (isActive) {
      return;
    }

    isActive = true;
    previouslyFocusedElement = document.activeElement;

    container.addEventListener('keydown', handleKeyDown);

    if (initialFocus) {
      const focusableElements = getFocusableElements(container);
      if (focusableElements.length > 0) {
        focusableElements[0].focus();
      }
    }
  };

  const deactivate = () => {
    if (!isActive) {
      return;
    }

    isActive = false;
    container.removeEventListener('keydown', handleKeyDown);

    if (returnFocus && previouslyFocusedElement && typeof previouslyFocusedElement.focus === 'function') {
      previouslyFocusedElement.focus();
    }

    previouslyFocusedElement = null;
  };

  return { activate, deactivate };
};

/**
 * Generates a visually hidden style object for screen-reader-only content.
 *
 * @returns {object} CSS style object for visually hidden content
 */
export const getVisuallyHiddenStyle = () => {
  return {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: '0',
  };
};

/**
 * Generates an ARIA live region announcement text for data updates.
 *
 * @param {string} section - The dashboard section name
 * @param {string} [detail=''] - Additional detail about the update
 * @returns {string} Announcement text for screen readers
 */
export const generateLiveRegionAnnouncement = (section, detail = '') => {
  const safeSection = section || 'Dashboard';
  if (detail) {
    return `${safeSection} data updated: ${detail}`;
  }
  return `${safeSection} data updated`;
};