/**
 * Business Logic Calculation Utilities
 * CIO IT Executive Dashboard
 *
 * Utility functions for dashboard calculations including variance percentage,
 * burn rate, savings percentage, progress percentage, RAG status determination
 * based on thresholds, and aggregation helpers for financial summaries.
 */

import { RAG_STATUS } from '../constants/enums';

/**
 * Computes the variance percentage between actual and budget/target values.
 * Formula: ((budget - actual) / budget) * 100
 *
 * @param {number} budget - The budget or target value
 * @param {number} actual - The actual value
 * @returns {number} The variance percentage (positive means under budget, negative means over budget)
 */
export const computeVariancePercentage = (budget, actual) => {
  if (budget === null || budget === undefined || isNaN(budget) || budget === 0) {
    return 0;
  }
  if (actual === null || actual === undefined || isNaN(actual)) {
    return 0;
  }
  return Math.round(((budget - actual) / budget) * 10000) / 100;
};

/**
 * Computes the utilization percentage of actual spend against budget.
 * Formula: (actual / budget) * 100
 *
 * @param {number} budget - The budget or target value
 * @param {number} actual - The actual value
 * @returns {number} The utilization percentage
 */
export const computeUtilizationPercentage = (budget, actual) => {
  if (budget === null || budget === undefined || isNaN(budget) || budget === 0) {
    return 0;
  }
  if (actual === null || actual === undefined || isNaN(actual)) {
    return 0;
  }
  return Math.round((actual / budget) * 10000) / 100;
};

/**
 * Computes the burn rate for a program or project.
 * Formula: (actualSpend / approvedBudget) * 100
 *
 * @param {number} actualSpend - The actual spend to date
 * @param {number} approvedBudget - The approved budget
 * @returns {number} The burn rate percentage
 */
export const computeBurnRate = (actualSpend, approvedBudget) => {
  if (approvedBudget === null || approvedBudget === undefined || isNaN(approvedBudget) || approvedBudget === 0) {
    return 0;
  }
  if (actualSpend === null || actualSpend === undefined || isNaN(actualSpend)) {
    return 0;
  }
  return Math.round((actualSpend / approvedBudget) * 10000) / 100;
};

/**
 * Computes the savings percentage relative to total spend.
 * Formula: (savings / totalSpend) * 100
 *
 * @param {number} savings - The savings amount
 * @param {number} totalSpend - The total spend amount
 * @returns {number} The savings percentage
 */
export const computeSavingsPercentage = (savings, totalSpend) => {
  if (totalSpend === null || totalSpend === undefined || isNaN(totalSpend) || totalSpend === 0) {
    return 0;
  }
  if (savings === null || savings === undefined || isNaN(savings)) {
    return 0;
  }
  return Math.round((savings / totalSpend) * 10000) / 100;
};

/**
 * Computes the progress percentage.
 * Formula: (current / target) * 100, clamped to 0-100
 *
 * @param {number} current - The current progress value
 * @param {number} target - The target value
 * @returns {number} The progress percentage (0-100)
 */
export const computeProgressPercentage = (current, target) => {
  if (target === null || target === undefined || isNaN(target) || target === 0) {
    return 0;
  }
  if (current === null || current === undefined || isNaN(current)) {
    return 0;
  }
  const pct = Math.round((current / target) * 10000) / 100;
  return Math.min(Math.max(pct, 0), 100);
};

/**
 * Computes the remaining percentage from a progress value.
 *
 * @param {number} progressPct - The current progress percentage (0-100)
 * @returns {number} The remaining percentage
 */
export const computeRemainingPercentage = (progressPct) => {
  if (progressPct === null || progressPct === undefined || isNaN(progressPct)) {
    return 100;
  }
  const clamped = Math.min(Math.max(progressPct, 0), 100);
  return Math.round((100 - clamped) * 100) / 100;
};

/**
 * Determines RAG status based on a value-to-target ratio.
 * - Green: ratio >= 0.95 (95% or above)
 * - Amber: ratio >= 0.80 (80% to 94%)
 * - Red: ratio < 0.80 (below 80%)
 *
 * @param {number} value - The actual value
 * @param {number} target - The target value
 * @returns {string} RAG status ('Green', 'Amber', or 'Red')
 */
export const determineRagStatus = (value, target) => {
  if (target === null || target === undefined || isNaN(target) || target === 0) {
    return RAG_STATUS.RED;
  }
  if (value === null || value === undefined || isNaN(value)) {
    return RAG_STATUS.RED;
  }

  const ratio = value / target;

  if (ratio >= 0.95) {
    return RAG_STATUS.GREEN;
  }
  if (ratio >= 0.80) {
    return RAG_STATUS.AMBER;
  }
  return RAG_STATUS.RED;
};

/**
 * Determines RAG status based on custom thresholds.
 *
 * @param {number} value - The value to evaluate
 * @param {object} thresholds - Threshold configuration
 * @param {number} thresholds.green - Minimum value for Green status
 * @param {number} thresholds.amber - Minimum value for Amber status
 * @returns {string} RAG status ('Green', 'Amber', or 'Red')
 */
export const determineRagStatusWithThresholds = (value, thresholds) => {
  if (value === null || value === undefined || isNaN(value)) {
    return RAG_STATUS.RED;
  }
  if (!thresholds || typeof thresholds !== 'object') {
    return RAG_STATUS.RED;
  }

  const { green, amber } = thresholds;

  if (green === undefined || amber === undefined) {
    return RAG_STATUS.RED;
  }

  if (value >= green) {
    return RAG_STATUS.GREEN;
  }
  if (value >= amber) {
    return RAG_STATUS.AMBER;
  }
  return RAG_STATUS.RED;
};

/**
 * Determines RAG status for budget variance.
 * Positive variance (under budget) is good.
 * - Green: variance >= 0 (on or under budget)
 * - Amber: variance >= -5% (slightly over budget)
 * - Red: variance < -5% (significantly over budget)
 *
 * @param {number} budget - The budget amount
 * @param {number} actual - The actual spend amount
 * @returns {string} RAG status ('Green', 'Amber', or 'Red')
 */
export const determineBudgetRagStatus = (budget, actual) => {
  if (budget === null || budget === undefined || isNaN(budget) || budget === 0) {
    return RAG_STATUS.RED;
  }
  if (actual === null || actual === undefined || isNaN(actual)) {
    return RAG_STATUS.RED;
  }

  const variancePct = computeVariancePercentage(budget, actual);

  if (variancePct >= 0) {
    return RAG_STATUS.GREEN;
  }
  if (variancePct >= -5) {
    return RAG_STATUS.AMBER;
  }
  return RAG_STATUS.RED;
};

/**
 * Determines progress status label based on progress percentage.
 * - On Track: progress >= 75%
 * - At Risk: progress >= 50%
 * - Behind: progress < 50%
 *
 * @param {number} progressPct - The progress percentage (0-100)
 * @returns {string} Progress status label
 */
export const determineProgressStatus = (progressPct) => {
  if (progressPct === null || progressPct === undefined || isNaN(progressPct)) {
    return 'Behind';
  }

  if (progressPct >= 75) {
    return 'On Track';
  }
  if (progressPct >= 50) {
    return 'At Risk';
  }
  return 'Behind';
};

/**
 * Computes the spend share percentage of a single item relative to total.
 * Formula: (itemSpend / totalSpend) * 100
 *
 * @param {number} itemSpend - The individual item spend
 * @param {number} totalSpend - The total spend
 * @returns {number} The spend share percentage
 */
export const computeSpendShare = (itemSpend, totalSpend) => {
  if (totalSpend === null || totalSpend === undefined || isNaN(totalSpend) || totalSpend === 0) {
    return 0;
  }
  if (itemSpend === null || itemSpend === undefined || isNaN(itemSpend)) {
    return 0;
  }
  return Math.round((itemSpend / totalSpend) * 10000) / 100;
};

/**
 * Computes cost per head.
 *
 * @param {number} cost - The total cost
 * @param {number} headcount - The number of heads
 * @returns {number} The cost per head
 */
export const computeCostPerHead = (cost, headcount) => {
  if (headcount === null || headcount === undefined || isNaN(headcount) || headcount === 0) {
    return 0;
  }
  if (cost === null || cost === undefined || isNaN(cost)) {
    return 0;
  }
  return Math.round((cost / headcount) * 100) / 100;
};

/**
 * Aggregates an array of numeric values by summing them.
 *
 * @param {Array<object>} items - Array of objects to aggregate
 * @param {string} field - The field name to sum
 * @returns {number} The sum of the specified field
 */
export const aggregateSum = (items, field) => {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }
  if (!field || typeof field !== 'string') {
    return 0;
  }
  return items.reduce((sum, item) => {
    const value = item[field];
    if (value === null || value === undefined || isNaN(value)) {
      return sum;
    }
    return sum + value;
  }, 0);
};

/**
 * Computes the average of a numeric field across an array of objects.
 *
 * @param {Array<object>} items - Array of objects
 * @param {string} field - The field name to average
 * @returns {number} The average value, rounded to 2 decimal places
 */
export const aggregateAverage = (items, field) => {
  if (!Array.isArray(items) || items.length === 0) {
    return 0;
  }
  if (!field || typeof field !== 'string') {
    return 0;
  }
  const validItems = items.filter((item) => {
    const value = item[field];
    return value !== null && value !== undefined && !isNaN(value);
  });
  if (validItems.length === 0) {
    return 0;
  }
  const sum = validItems.reduce((acc, item) => acc + item[field], 0);
  return Math.round((sum / validItems.length) * 100) / 100;
};

/**
 * Groups an array of objects by a specified key and aggregates numeric fields.
 *
 * @param {Array<object>} items - Array of objects to group
 * @param {string} groupByField - The field to group by
 * @param {Array<string>} sumFields - Array of field names to sum within each group
 * @returns {Array<object>} Array of grouped objects with aggregated sums
 */
export const aggregateGroupBy = (items, groupByField, sumFields) => {
  if (!Array.isArray(items) || items.length === 0) {
    return [];
  }
  if (!groupByField || typeof groupByField !== 'string') {
    return [];
  }
  if (!Array.isArray(sumFields) || sumFields.length === 0) {
    return [];
  }

  const groups = {};

  for (const item of items) {
    const key = item[groupByField];
    if (key === null || key === undefined) {
      continue;
    }

    if (!groups[key]) {
      groups[key] = { [groupByField]: key, count: 0 };
      for (const field of sumFields) {
        groups[key][field] = 0;
      }
    }

    groups[key].count += 1;

    for (const field of sumFields) {
      const value = item[field];
      if (value !== null && value !== undefined && !isNaN(value)) {
        groups[key][field] += value;
      }
    }
  }

  return Object.values(groups);
};

/**
 * Counts items by a specified field value.
 *
 * @param {Array<object>} items - Array of objects
 * @param {string} field - The field to count by
 * @returns {object} Object with field values as keys and counts as values
 */
export const countBy = (items, field) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {};
  }
  if (!field || typeof field !== 'string') {
    return {};
  }

  const counts = {};

  for (const item of items) {
    const value = item[field];
    if (value === null || value === undefined) {
      continue;
    }
    const key = String(value);
    if (!counts[key]) {
      counts[key] = 0;
    }
    counts[key] += 1;
  }

  return counts;
};

/**
 * Computes a financial summary from an array of financial category objects.
 *
 * @param {Array<object>} categories - Array of financial category objects with budget, actuals, forecast, variance fields
 * @returns {object} Summary object with totalBudget, totalActuals, totalForecast, totalVariance, variancePct, utilizationPct
 */
export const computeFinancialSummary = (categories) => {
  if (!Array.isArray(categories) || categories.length === 0) {
    return {
      totalBudget: 0,
      totalActuals: 0,
      totalForecast: 0,
      totalVariance: 0,
      variancePct: 0,
      utilizationPct: 0,
      overBudgetCount: 0,
      underBudgetCount: 0,
    };
  }

  const totalBudget = aggregateSum(categories, 'budget');
  const totalActuals = aggregateSum(categories, 'actuals');
  const totalForecast = aggregateSum(categories, 'forecast');
  const totalVariance = aggregateSum(categories, 'variance');
  const variancePct = computeVariancePercentage(totalBudget, totalActuals);
  const utilizationPct = computeUtilizationPercentage(totalBudget, totalActuals);

  let overBudgetCount = 0;
  let underBudgetCount = 0;

  for (const category of categories) {
    if (category.actuals !== null && category.actuals !== undefined &&
        category.budget !== null && category.budget !== undefined) {
      if (category.actuals > category.budget) {
        overBudgetCount += 1;
      } else {
        underBudgetCount += 1;
      }
    }
  }

  return {
    totalBudget,
    totalActuals,
    totalForecast,
    totalVariance,
    variancePct,
    utilizationPct,
    overBudgetCount,
    underBudgetCount,
  };
};

/**
 * Computes a transformation budget summary from an array of program budget objects.
 *
 * @param {Array<object>} programs - Array of program budget objects
 * @returns {object} Summary object with totals, burn rate, and counts
 */
export const computeTransformationBudgetSummary = (programs) => {
  if (!Array.isArray(programs) || programs.length === 0) {
    return {
      totalApprovedBudget: 0,
      totalActualSpend: 0,
      totalForecastToComplete: 0,
      totalVariance: 0,
      burnRate: 0,
      overBudgetCount: 0,
      underBudgetCount: 0,
    };
  }

  const totalApprovedBudget = aggregateSum(programs, 'approved_budget');
  const totalActualSpend = aggregateSum(programs, 'actual_spend');
  const totalForecastToComplete = aggregateSum(programs, 'forecast_to_complete');
  const totalVariance = aggregateSum(programs, 'variance');
  const burnRate = computeBurnRate(totalActualSpend, totalApprovedBudget);

  let overBudgetCount = 0;
  let underBudgetCount = 0;

  for (const program of programs) {
    if (program.forecast_to_complete !== null && program.forecast_to_complete !== undefined &&
        program.approved_budget !== null && program.approved_budget !== undefined) {
      if (program.forecast_to_complete > program.approved_budget) {
        overBudgetCount += 1;
      } else {
        underBudgetCount += 1;
      }
    }
  }

  return {
    totalApprovedBudget,
    totalActualSpend,
    totalForecastToComplete,
    totalVariance,
    burnRate,
    overBudgetCount,
    underBudgetCount,
  };
};

/**
 * Computes a manpower summary from an array of manpower cost objects.
 *
 * @param {Array<object>} items - Array of manpower cost objects with cost and headcount fields
 * @returns {object} Summary object with totalCost, totalHeadcount, and costPerHead
 */
export const computeManpowerSummary = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      totalCost: 0,
      totalHeadcount: 0,
      costPerHead: 0,
    };
  }

  const totalCost = aggregateSum(items, 'cost');
  const totalHeadcount = aggregateSum(items, 'headcount');
  const costPerHead = computeCostPerHead(totalCost, totalHeadcount);

  return {
    totalCost,
    totalHeadcount,
    costPerHead,
  };
};

/**
 * Determines if a value exceeds a threshold (e.g., over budget, over contract).
 *
 * @param {number} value - The value to check
 * @param {number} threshold - The threshold to compare against
 * @returns {boolean} True if value exceeds threshold
 */
export const isOverThreshold = (value, threshold) => {
  if (value === null || value === undefined || isNaN(value)) {
    return false;
  }
  if (threshold === null || threshold === undefined || isNaN(threshold)) {
    return false;
  }
  return value > threshold;
};

/**
 * Computes the YoY (Year-over-Year) change direction.
 *
 * @param {number} yoyChange - The YoY change percentage
 * @returns {string} Direction: 'increase', 'decrease', or 'flat'
 */
export const computeYoYDirection = (yoyChange) => {
  if (yoyChange === null || yoyChange === undefined || isNaN(yoyChange)) {
    return 'flat';
  }
  if (yoyChange > 0) {
    return 'increase';
  }
  if (yoyChange < 0) {
    return 'decrease';
  }
  return 'flat';
};

/**
 * Computes the trend direction based on comparing first-half and second-half averages.
 *
 * @param {Array<number>} values - Array of numeric values in chronological order
 * @param {number} [threshold=5] - Percentage threshold to determine trend direction
 * @returns {string} Trend direction: 'increasing', 'decreasing', or 'stable'
 */
export const computeTrendDirection = (values, threshold = 5) => {
  if (!Array.isArray(values) || values.length < 2) {
    return 'stable';
  }

  const validValues = values.filter((v) => v !== null && v !== undefined && !isNaN(v));

  if (validValues.length < 2) {
    return 'stable';
  }

  const midpoint = Math.floor(validValues.length / 2);
  const firstHalf = validValues.slice(0, midpoint);
  const secondHalf = validValues.slice(midpoint);

  const firstHalfAvg = firstHalf.reduce((sum, v) => sum + v, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, v) => sum + v, 0) / secondHalf.length;

  if (firstHalfAvg === 0) {
    return 'stable';
  }

  const changePct = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

  if (changePct > threshold) {
    return 'increasing';
  }
  if (changePct < -threshold) {
    return 'decreasing';
  }
  return 'stable';
};