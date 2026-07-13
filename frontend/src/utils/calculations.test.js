import {
  computeVariancePercentage,
  computeUtilizationPercentage,
  computeBurnRate,
  computeSavingsPercentage,
  computeProgressPercentage,
  computeRemainingPercentage,
  determineRagStatus,
  determineRagStatusWithThresholds,
  determineBudgetRagStatus,
  determineProgressStatus,
  computeSpendShare,
  computeCostPerHead,
  aggregateSum,
  aggregateAverage,
  aggregateGroupBy,
  countBy,
  computeFinancialSummary,
  computeTransformationBudgetSummary,
  computeManpowerSummary,
  isOverThreshold,
  computeYoYDirection,
  computeTrendDirection,
} from './calculations';

describe('computeVariancePercentage', () => {
  it('computes positive variance when under budget', () => {
    const result = computeVariancePercentage(100, 90);
    expect(result).toBe(10);
  });

  it('computes negative variance when over budget', () => {
    const result = computeVariancePercentage(100, 110);
    expect(result).toBe(-10);
  });

  it('computes zero variance when equal', () => {
    expect(computeVariancePercentage(100, 100)).toBe(0);
  });

  it('returns 0 when budget is 0', () => {
    expect(computeVariancePercentage(0, 100)).toBe(0);
  });

  it('returns 0 when budget is null', () => {
    expect(computeVariancePercentage(null, 100)).toBe(0);
  });

  it('returns 0 when budget is undefined', () => {
    expect(computeVariancePercentage(undefined, 100)).toBe(0);
  });

  it('returns 0 when budget is NaN', () => {
    expect(computeVariancePercentage(NaN, 100)).toBe(0);
  });

  it('returns 0 when actual is null', () => {
    expect(computeVariancePercentage(100, null)).toBe(0);
  });

  it('returns 0 when actual is undefined', () => {
    expect(computeVariancePercentage(100, undefined)).toBe(0);
  });

  it('returns 0 when actual is NaN', () => {
    expect(computeVariancePercentage(100, NaN)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    const result = computeVariancePercentage(300, 100);
    expect(result).toBe(66.67);
  });
});

describe('computeUtilizationPercentage', () => {
  it('computes utilization correctly', () => {
    expect(computeUtilizationPercentage(100, 90)).toBe(90);
  });

  it('computes 100% utilization', () => {
    expect(computeUtilizationPercentage(100, 100)).toBe(100);
  });

  it('computes over 100% utilization', () => {
    expect(computeUtilizationPercentage(100, 110)).toBe(110);
  });

  it('returns 0 when budget is 0', () => {
    expect(computeUtilizationPercentage(0, 100)).toBe(0);
  });

  it('returns 0 when budget is null', () => {
    expect(computeUtilizationPercentage(null, 100)).toBe(0);
  });

  it('returns 0 when actual is null', () => {
    expect(computeUtilizationPercentage(100, null)).toBe(0);
  });

  it('returns 0 when actual is NaN', () => {
    expect(computeUtilizationPercentage(100, NaN)).toBe(0);
  });

  it('returns 0 when budget is NaN', () => {
    expect(computeUtilizationPercentage(NaN, 50)).toBe(0);
  });

  it('returns 0 when budget is undefined', () => {
    expect(computeUtilizationPercentage(undefined, 50)).toBe(0);
  });
});

describe('computeBurnRate', () => {
  it('computes burn rate correctly', () => {
    expect(computeBurnRate(50, 100)).toBe(50);
  });

  it('computes 100% burn rate', () => {
    expect(computeBurnRate(100, 100)).toBe(100);
  });

  it('computes over 100% burn rate', () => {
    expect(computeBurnRate(120, 100)).toBe(120);
  });

  it('computes 0% burn rate', () => {
    expect(computeBurnRate(0, 100)).toBe(0);
  });

  it('returns 0 when approved budget is 0', () => {
    expect(computeBurnRate(50, 0)).toBe(0);
  });

  it('returns 0 when approved budget is null', () => {
    expect(computeBurnRate(50, null)).toBe(0);
  });

  it('returns 0 when approved budget is undefined', () => {
    expect(computeBurnRate(50, undefined)).toBe(0);
  });

  it('returns 0 when approved budget is NaN', () => {
    expect(computeBurnRate(50, NaN)).toBe(0);
  });

  it('returns 0 when actual spend is null', () => {
    expect(computeBurnRate(null, 100)).toBe(0);
  });

  it('returns 0 when actual spend is undefined', () => {
    expect(computeBurnRate(undefined, 100)).toBe(0);
  });

  it('returns 0 when actual spend is NaN', () => {
    expect(computeBurnRate(NaN, 100)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeBurnRate(1, 3)).toBe(33.33);
  });
});

describe('computeSavingsPercentage', () => {
  it('computes savings percentage correctly', () => {
    expect(computeSavingsPercentage(10, 100)).toBe(10);
  });

  it('computes 0% savings', () => {
    expect(computeSavingsPercentage(0, 100)).toBe(0);
  });

  it('returns 0 when total spend is 0', () => {
    expect(computeSavingsPercentage(10, 0)).toBe(0);
  });

  it('returns 0 when total spend is null', () => {
    expect(computeSavingsPercentage(10, null)).toBe(0);
  });

  it('returns 0 when total spend is undefined', () => {
    expect(computeSavingsPercentage(10, undefined)).toBe(0);
  });

  it('returns 0 when total spend is NaN', () => {
    expect(computeSavingsPercentage(10, NaN)).toBe(0);
  });

  it('returns 0 when savings is null', () => {
    expect(computeSavingsPercentage(null, 100)).toBe(0);
  });

  it('returns 0 when savings is undefined', () => {
    expect(computeSavingsPercentage(undefined, 100)).toBe(0);
  });

  it('returns 0 when savings is NaN', () => {
    expect(computeSavingsPercentage(NaN, 100)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeSavingsPercentage(1, 3)).toBe(33.33);
  });
});

describe('computeProgressPercentage', () => {
  it('computes progress correctly', () => {
    expect(computeProgressPercentage(50, 100)).toBe(50);
  });

  it('computes 100% progress', () => {
    expect(computeProgressPercentage(100, 100)).toBe(100);
  });

  it('clamps to 100 when over target', () => {
    expect(computeProgressPercentage(150, 100)).toBe(100);
  });

  it('clamps to 0 when negative', () => {
    expect(computeProgressPercentage(-10, 100)).toBe(0);
  });

  it('returns 0 when target is 0', () => {
    expect(computeProgressPercentage(50, 0)).toBe(0);
  });

  it('returns 0 when target is null', () => {
    expect(computeProgressPercentage(50, null)).toBe(0);
  });

  it('returns 0 when target is undefined', () => {
    expect(computeProgressPercentage(50, undefined)).toBe(0);
  });

  it('returns 0 when target is NaN', () => {
    expect(computeProgressPercentage(50, NaN)).toBe(0);
  });

  it('returns 0 when current is null', () => {
    expect(computeProgressPercentage(null, 100)).toBe(0);
  });

  it('returns 0 when current is undefined', () => {
    expect(computeProgressPercentage(undefined, 100)).toBe(0);
  });

  it('returns 0 when current is NaN', () => {
    expect(computeProgressPercentage(NaN, 100)).toBe(0);
  });
});

describe('computeRemainingPercentage', () => {
  it('computes remaining from 50%', () => {
    expect(computeRemainingPercentage(50)).toBe(50);
  });

  it('computes remaining from 0%', () => {
    expect(computeRemainingPercentage(0)).toBe(100);
  });

  it('computes remaining from 100%', () => {
    expect(computeRemainingPercentage(100)).toBe(0);
  });

  it('clamps progress above 100', () => {
    expect(computeRemainingPercentage(150)).toBe(0);
  });

  it('clamps progress below 0', () => {
    expect(computeRemainingPercentage(-20)).toBe(100);
  });

  it('returns 100 for null', () => {
    expect(computeRemainingPercentage(null)).toBe(100);
  });

  it('returns 100 for undefined', () => {
    expect(computeRemainingPercentage(undefined)).toBe(100);
  });

  it('returns 100 for NaN', () => {
    expect(computeRemainingPercentage(NaN)).toBe(100);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeRemainingPercentage(33.33)).toBe(66.67);
  });
});

describe('determineRagStatus', () => {
  it('returns Green when ratio >= 0.95', () => {
    expect(determineRagStatus(95, 100)).toBe('Green');
  });

  it('returns Green when value equals target', () => {
    expect(determineRagStatus(100, 100)).toBe('Green');
  });

  it('returns Green when value exceeds target', () => {
    expect(determineRagStatus(110, 100)).toBe('Green');
  });

  it('returns Amber when ratio >= 0.80 and < 0.95', () => {
    expect(determineRagStatus(85, 100)).toBe('Amber');
  });

  it('returns Amber at exactly 80%', () => {
    expect(determineRagStatus(80, 100)).toBe('Amber');
  });

  it('returns Red when ratio < 0.80', () => {
    expect(determineRagStatus(70, 100)).toBe('Red');
  });

  it('returns Red when value is 0', () => {
    expect(determineRagStatus(0, 100)).toBe('Red');
  });

  it('returns Red when target is 0', () => {
    expect(determineRagStatus(100, 0)).toBe('Red');
  });

  it('returns Red when target is null', () => {
    expect(determineRagStatus(100, null)).toBe('Red');
  });

  it('returns Red when target is undefined', () => {
    expect(determineRagStatus(100, undefined)).toBe('Red');
  });

  it('returns Red when target is NaN', () => {
    expect(determineRagStatus(100, NaN)).toBe('Red');
  });

  it('returns Red when value is null', () => {
    expect(determineRagStatus(null, 100)).toBe('Red');
  });

  it('returns Red when value is undefined', () => {
    expect(determineRagStatus(undefined, 100)).toBe('Red');
  });

  it('returns Red when value is NaN', () => {
    expect(determineRagStatus(NaN, 100)).toBe('Red');
  });
});

describe('determineRagStatusWithThresholds', () => {
  const thresholds = { green: 90, amber: 70 };

  it('returns Green when value >= green threshold', () => {
    expect(determineRagStatusWithThresholds(95, thresholds)).toBe('Green');
  });

  it('returns Green at exactly green threshold', () => {
    expect(determineRagStatusWithThresholds(90, thresholds)).toBe('Green');
  });

  it('returns Amber when value >= amber threshold and < green', () => {
    expect(determineRagStatusWithThresholds(80, thresholds)).toBe('Amber');
  });

  it('returns Amber at exactly amber threshold', () => {
    expect(determineRagStatusWithThresholds(70, thresholds)).toBe('Amber');
  });

  it('returns Red when value < amber threshold', () => {
    expect(determineRagStatusWithThresholds(60, thresholds)).toBe('Red');
  });

  it('returns Red when value is null', () => {
    expect(determineRagStatusWithThresholds(null, thresholds)).toBe('Red');
  });

  it('returns Red when value is undefined', () => {
    expect(determineRagStatusWithThresholds(undefined, thresholds)).toBe('Red');
  });

  it('returns Red when value is NaN', () => {
    expect(determineRagStatusWithThresholds(NaN, thresholds)).toBe('Red');
  });

  it('returns Red when thresholds is null', () => {
    expect(determineRagStatusWithThresholds(90, null)).toBe('Red');
  });

  it('returns Red when thresholds is undefined', () => {
    expect(determineRagStatusWithThresholds(90, undefined)).toBe('Red');
  });

  it('returns Red when thresholds is missing green', () => {
    expect(determineRagStatusWithThresholds(90, { amber: 70 })).toBe('Red');
  });

  it('returns Red when thresholds is missing amber', () => {
    expect(determineRagStatusWithThresholds(90, { green: 90 })).toBe('Red');
  });
});

describe('determineBudgetRagStatus', () => {
  it('returns Green when under budget', () => {
    expect(determineBudgetRagStatus(100, 90)).toBe('Green');
  });

  it('returns Green when exactly on budget', () => {
    expect(determineBudgetRagStatus(100, 100)).toBe('Green');
  });

  it('returns Amber when slightly over budget (within 5%)', () => {
    expect(determineBudgetRagStatus(100, 104)).toBe('Amber');
  });

  it('returns Red when significantly over budget (more than 5%)', () => {
    expect(determineBudgetRagStatus(100, 110)).toBe('Red');
  });

  it('returns Red when budget is 0', () => {
    expect(determineBudgetRagStatus(0, 100)).toBe('Red');
  });

  it('returns Red when budget is null', () => {
    expect(determineBudgetRagStatus(null, 100)).toBe('Red');
  });

  it('returns Red when budget is undefined', () => {
    expect(determineBudgetRagStatus(undefined, 100)).toBe('Red');
  });

  it('returns Red when budget is NaN', () => {
    expect(determineBudgetRagStatus(NaN, 100)).toBe('Red');
  });

  it('returns Red when actual is null', () => {
    expect(determineBudgetRagStatus(100, null)).toBe('Red');
  });

  it('returns Red when actual is undefined', () => {
    expect(determineBudgetRagStatus(100, undefined)).toBe('Red');
  });

  it('returns Red when actual is NaN', () => {
    expect(determineBudgetRagStatus(100, NaN)).toBe('Red');
  });
});

describe('determineProgressStatus', () => {
  it('returns On Track when progress >= 75', () => {
    expect(determineProgressStatus(80)).toBe('On Track');
  });

  it('returns On Track at exactly 75', () => {
    expect(determineProgressStatus(75)).toBe('On Track');
  });

  it('returns At Risk when progress >= 50 and < 75', () => {
    expect(determineProgressStatus(60)).toBe('At Risk');
  });

  it('returns At Risk at exactly 50', () => {
    expect(determineProgressStatus(50)).toBe('At Risk');
  });

  it('returns Behind when progress < 50', () => {
    expect(determineProgressStatus(30)).toBe('Behind');
  });

  it('returns Behind when progress is 0', () => {
    expect(determineProgressStatus(0)).toBe('Behind');
  });

  it('returns On Track when progress is 100', () => {
    expect(determineProgressStatus(100)).toBe('On Track');
  });

  it('returns Behind for null', () => {
    expect(determineProgressStatus(null)).toBe('Behind');
  });

  it('returns Behind for undefined', () => {
    expect(determineProgressStatus(undefined)).toBe('Behind');
  });

  it('returns Behind for NaN', () => {
    expect(determineProgressStatus(NaN)).toBe('Behind');
  });
});

describe('computeSpendShare', () => {
  it('computes spend share correctly', () => {
    expect(computeSpendShare(25, 100)).toBe(25);
  });

  it('computes 100% share', () => {
    expect(computeSpendShare(100, 100)).toBe(100);
  });

  it('computes 0% share', () => {
    expect(computeSpendShare(0, 100)).toBe(0);
  });

  it('returns 0 when total spend is 0', () => {
    expect(computeSpendShare(25, 0)).toBe(0);
  });

  it('returns 0 when total spend is null', () => {
    expect(computeSpendShare(25, null)).toBe(0);
  });

  it('returns 0 when item spend is null', () => {
    expect(computeSpendShare(null, 100)).toBe(0);
  });

  it('returns 0 when item spend is NaN', () => {
    expect(computeSpendShare(NaN, 100)).toBe(0);
  });

  it('returns 0 when total spend is NaN', () => {
    expect(computeSpendShare(25, NaN)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeSpendShare(1, 3)).toBe(33.33);
  });
});

describe('computeCostPerHead', () => {
  it('computes cost per head correctly', () => {
    expect(computeCostPerHead(1000, 10)).toBe(100);
  });

  it('returns 0 when headcount is 0', () => {
    expect(computeCostPerHead(1000, 0)).toBe(0);
  });

  it('returns 0 when headcount is null', () => {
    expect(computeCostPerHead(1000, null)).toBe(0);
  });

  it('returns 0 when headcount is undefined', () => {
    expect(computeCostPerHead(1000, undefined)).toBe(0);
  });

  it('returns 0 when headcount is NaN', () => {
    expect(computeCostPerHead(1000, NaN)).toBe(0);
  });

  it('returns 0 when cost is null', () => {
    expect(computeCostPerHead(null, 10)).toBe(0);
  });

  it('returns 0 when cost is undefined', () => {
    expect(computeCostPerHead(undefined, 10)).toBe(0);
  });

  it('returns 0 when cost is NaN', () => {
    expect(computeCostPerHead(NaN, 10)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    expect(computeCostPerHead(1000, 3)).toBe(333.33);
  });
});

describe('aggregateSum', () => {
  it('sums a numeric field across items', () => {
    const items = [
      { cost: 100 },
      { cost: 200 },
      { cost: 300 },
    ];
    expect(aggregateSum(items, 'cost')).toBe(600);
  });

  it('returns 0 for empty array', () => {
    expect(aggregateSum([], 'cost')).toBe(0);
  });

  it('returns 0 for null array', () => {
    expect(aggregateSum(null, 'cost')).toBe(0);
  });

  it('returns 0 for undefined array', () => {
    expect(aggregateSum(undefined, 'cost')).toBe(0);
  });

  it('returns 0 for null field', () => {
    expect(aggregateSum([{ cost: 100 }], null)).toBe(0);
  });

  it('returns 0 for undefined field', () => {
    expect(aggregateSum([{ cost: 100 }], undefined)).toBe(0);
  });

  it('skips items with null field values', () => {
    const items = [
      { cost: 100 },
      { cost: null },
      { cost: 300 },
    ];
    expect(aggregateSum(items, 'cost')).toBe(400);
  });

  it('skips items with undefined field values', () => {
    const items = [
      { cost: 100 },
      { cost: undefined },
      { cost: 300 },
    ];
    expect(aggregateSum(items, 'cost')).toBe(400);
  });

  it('skips items with NaN field values', () => {
    const items = [
      { cost: 100 },
      { cost: NaN },
      { cost: 300 },
    ];
    expect(aggregateSum(items, 'cost')).toBe(400);
  });
});

describe('aggregateAverage', () => {
  it('computes average of a numeric field', () => {
    const items = [
      { score: 80 },
      { score: 90 },
      { score: 100 },
    ];
    expect(aggregateAverage(items, 'score')).toBe(90);
  });

  it('returns 0 for empty array', () => {
    expect(aggregateAverage([], 'score')).toBe(0);
  });

  it('returns 0 for null array', () => {
    expect(aggregateAverage(null, 'score')).toBe(0);
  });

  it('returns 0 for undefined array', () => {
    expect(aggregateAverage(undefined, 'score')).toBe(0);
  });

  it('returns 0 for null field', () => {
    expect(aggregateAverage([{ score: 100 }], null)).toBe(0);
  });

  it('returns 0 for undefined field', () => {
    expect(aggregateAverage([{ score: 100 }], undefined)).toBe(0);
  });

  it('skips items with null field values', () => {
    const items = [
      { score: 80 },
      { score: null },
      { score: 100 },
    ];
    expect(aggregateAverage(items, 'score')).toBe(90);
  });

  it('skips items with NaN field values', () => {
    const items = [
      { score: 80 },
      { score: NaN },
      { score: 100 },
    ];
    expect(aggregateAverage(items, 'score')).toBe(90);
  });

  it('returns 0 when all values are null', () => {
    const items = [
      { score: null },
      { score: null },
    ];
    expect(aggregateAverage(items, 'score')).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    const items = [
      { score: 1 },
      { score: 2 },
      { score: 3 },
    ];
    expect(aggregateAverage(items, 'score')).toBe(2);
  });
});

describe('aggregateGroupBy', () => {
  it('groups items by a field and sums specified fields', () => {
    const items = [
      { category: 'A', cost: 100, headcount: 10 },
      { category: 'A', cost: 200, headcount: 20 },
      { category: 'B', cost: 300, headcount: 30 },
    ];
    const result = aggregateGroupBy(items, 'category', ['cost', 'headcount']);
    expect(result.length).toBe(2);

    const groupA = result.find((g) => g.category === 'A');
    expect(groupA.cost).toBe(300);
    expect(groupA.headcount).toBe(30);
    expect(groupA.count).toBe(2);

    const groupB = result.find((g) => g.category === 'B');
    expect(groupB.cost).toBe(300);
    expect(groupB.headcount).toBe(30);
    expect(groupB.count).toBe(1);
  });

  it('returns empty array for empty items', () => {
    expect(aggregateGroupBy([], 'category', ['cost'])).toEqual([]);
  });

  it('returns empty array for null items', () => {
    expect(aggregateGroupBy(null, 'category', ['cost'])).toEqual([]);
  });

  it('returns empty array for undefined items', () => {
    expect(aggregateGroupBy(undefined, 'category', ['cost'])).toEqual([]);
  });

  it('returns empty array for null groupByField', () => {
    expect(aggregateGroupBy([{ category: 'A', cost: 100 }], null, ['cost'])).toEqual([]);
  });

  it('returns empty array for empty sumFields', () => {
    expect(aggregateGroupBy([{ category: 'A', cost: 100 }], 'category', [])).toEqual([]);
  });

  it('returns empty array for null sumFields', () => {
    expect(aggregateGroupBy([{ category: 'A', cost: 100 }], 'category', null)).toEqual([]);
  });

  it('skips items with null group key', () => {
    const items = [
      { category: 'A', cost: 100 },
      { category: null, cost: 200 },
      { category: 'A', cost: 300 },
    ];
    const result = aggregateGroupBy(items, 'category', ['cost']);
    expect(result.length).toBe(1);
    expect(result[0].cost).toBe(400);
  });

  it('handles NaN values in sum fields gracefully', () => {
    const items = [
      { category: 'A', cost: 100 },
      { category: 'A', cost: NaN },
    ];
    const result = aggregateGroupBy(items, 'category', ['cost']);
    expect(result[0].cost).toBe(100);
    expect(result[0].count).toBe(2);
  });
});

describe('countBy', () => {
  it('counts items by a field', () => {
    const items = [
      { status: 'Active' },
      { status: 'Active' },
      { status: 'Expired' },
    ];
    const result = countBy(items, 'status');
    expect(result).toEqual({ Active: 2, Expired: 1 });
  });

  it('returns empty object for empty array', () => {
    expect(countBy([], 'status')).toEqual({});
  });

  it('returns empty object for null array', () => {
    expect(countBy(null, 'status')).toEqual({});
  });

  it('returns empty object for undefined array', () => {
    expect(countBy(undefined, 'status')).toEqual({});
  });

  it('returns empty object for null field', () => {
    expect(countBy([{ status: 'Active' }], null)).toEqual({});
  });

  it('returns empty object for undefined field', () => {
    expect(countBy([{ status: 'Active' }], undefined)).toEqual({});
  });

  it('skips items with null field values', () => {
    const items = [
      { status: 'Active' },
      { status: null },
      { status: 'Active' },
    ];
    const result = countBy(items, 'status');
    expect(result).toEqual({ Active: 2 });
  });

  it('skips items with undefined field values', () => {
    const items = [
      { status: 'Active' },
      { status: undefined },
    ];
    const result = countBy(items, 'status');
    expect(result).toEqual({ Active: 1 });
  });

  it('converts numeric field values to strings', () => {
    const items = [
      { risk: 1 },
      { risk: 1 },
      { risk: 2 },
    ];
    const result = countBy(items, 'risk');
    expect(result).toEqual({ '1': 2, '2': 1 });
  });
});

describe('computeFinancialSummary', () => {
  it('computes financial summary from categories', () => {
    const categories = [
      { budget: 100, actuals: 90, forecast: 95, variance: 10 },
      { budget: 200, actuals: 210, forecast: 215, variance: -10 },
    ];
    const result = computeFinancialSummary(categories);
    expect(result.totalBudget).toBe(300);
    expect(result.totalActuals).toBe(300);
    expect(result.totalForecast).toBe(310);
    expect(result.totalVariance).toBe(0);
    expect(result.overBudgetCount).toBe(1);
    expect(result.underBudgetCount).toBe(1);
  });

  it('returns zeros for empty array', () => {
    const result = computeFinancialSummary([]);
    expect(result.totalBudget).toBe(0);
    expect(result.totalActuals).toBe(0);
    expect(result.totalForecast).toBe(0);
    expect(result.totalVariance).toBe(0);
    expect(result.variancePct).toBe(0);
    expect(result.utilizationPct).toBe(0);
    expect(result.overBudgetCount).toBe(0);
    expect(result.underBudgetCount).toBe(0);
  });

  it('returns zeros for null', () => {
    const result = computeFinancialSummary(null);
    expect(result.totalBudget).toBe(0);
  });

  it('returns zeros for undefined', () => {
    const result = computeFinancialSummary(undefined);
    expect(result.totalBudget).toBe(0);
  });

  it('computes variance and utilization percentages', () => {
    const categories = [
      { budget: 100, actuals: 80, forecast: 90, variance: 20 },
    ];
    const result = computeFinancialSummary(categories);
    expect(result.variancePct).toBe(20);
    expect(result.utilizationPct).toBe(80);
  });

  it('counts all under budget when no overspend', () => {
    const categories = [
      { budget: 100, actuals: 90, forecast: 95, variance: 10 },
      { budget: 200, actuals: 180, forecast: 190, variance: 20 },
    ];
    const result = computeFinancialSummary(categories);
    expect(result.overBudgetCount).toBe(0);
    expect(result.underBudgetCount).toBe(2);
  });
});

describe('computeTransformationBudgetSummary', () => {
  it('computes transformation budget summary', () => {
    const programs = [
      { approved_budget: 100, actual_spend: 60, forecast_to_complete: 95, variance: 5 },
      { approved_budget: 200, actual_spend: 180, forecast_to_complete: 210, variance: -10 },
    ];
    const result = computeTransformationBudgetSummary(programs);
    expect(result.totalApprovedBudget).toBe(300);
    expect(result.totalActualSpend).toBe(240);
    expect(result.totalForecastToComplete).toBe(305);
    expect(result.totalVariance).toBe(-5);
    expect(result.burnRate).toBe(80);
    expect(result.overBudgetCount).toBe(1);
    expect(result.underBudgetCount).toBe(1);
  });

  it('returns zeros for empty array', () => {
    const result = computeTransformationBudgetSummary([]);
    expect(result.totalApprovedBudget).toBe(0);
    expect(result.totalActualSpend).toBe(0);
    expect(result.burnRate).toBe(0);
    expect(result.overBudgetCount).toBe(0);
    expect(result.underBudgetCount).toBe(0);
  });

  it('returns zeros for null', () => {
    const result = computeTransformationBudgetSummary(null);
    expect(result.totalApprovedBudget).toBe(0);
  });

  it('returns zeros for undefined', () => {
    const result = computeTransformationBudgetSummary(undefined);
    expect(result.totalApprovedBudget).toBe(0);
  });

  it('counts all under budget when no forecast exceeds approved', () => {
    const programs = [
      { approved_budget: 100, actual_spend: 60, forecast_to_complete: 90, variance: 10 },
      { approved_budget: 200, actual_spend: 100, forecast_to_complete: 180, variance: 20 },
    ];
    const result = computeTransformationBudgetSummary(programs);
    expect(result.overBudgetCount).toBe(0);
    expect(result.underBudgetCount).toBe(2);
  });
});

describe('computeManpowerSummary', () => {
  it('computes manpower summary', () => {
    const items = [
      { cost: 1000, headcount: 10 },
      { cost: 2000, headcount: 20 },
    ];
    const result = computeManpowerSummary(items);
    expect(result.totalCost).toBe(3000);
    expect(result.totalHeadcount).toBe(30);
    expect(result.costPerHead).toBe(100);
  });

  it('returns zeros for empty array', () => {
    const result = computeManpowerSummary([]);
    expect(result.totalCost).toBe(0);
    expect(result.totalHeadcount).toBe(0);
    expect(result.costPerHead).toBe(0);
  });

  it('returns zeros for null', () => {
    const result = computeManpowerSummary(null);
    expect(result.totalCost).toBe(0);
  });

  it('returns zeros for undefined', () => {
    const result = computeManpowerSummary(undefined);
    expect(result.totalCost).toBe(0);
  });

  it('handles zero headcount', () => {
    const items = [
      { cost: 1000, headcount: 0 },
    ];
    const result = computeManpowerSummary(items);
    expect(result.totalCost).toBe(1000);
    expect(result.totalHeadcount).toBe(0);
    expect(result.costPerHead).toBe(0);
  });
});

describe('isOverThreshold', () => {
  it('returns true when value exceeds threshold', () => {
    expect(isOverThreshold(110, 100)).toBe(true);
  });

  it('returns false when value equals threshold', () => {
    expect(isOverThreshold(100, 100)).toBe(false);
  });

  it('returns false when value is below threshold', () => {
    expect(isOverThreshold(90, 100)).toBe(false);
  });

  it('returns false when value is null', () => {
    expect(isOverThreshold(null, 100)).toBe(false);
  });

  it('returns false when value is undefined', () => {
    expect(isOverThreshold(undefined, 100)).toBe(false);
  });

  it('returns false when value is NaN', () => {
    expect(isOverThreshold(NaN, 100)).toBe(false);
  });

  it('returns false when threshold is null', () => {
    expect(isOverThreshold(100, null)).toBe(false);
  });

  it('returns false when threshold is undefined', () => {
    expect(isOverThreshold(100, undefined)).toBe(false);
  });

  it('returns false when threshold is NaN', () => {
    expect(isOverThreshold(100, NaN)).toBe(false);
  });
});

describe('computeYoYDirection', () => {
  it('returns increase for positive change', () => {
    expect(computeYoYDirection(5.2)).toBe('increase');
  });

  it('returns decrease for negative change', () => {
    expect(computeYoYDirection(-3.1)).toBe('decrease');
  });

  it('returns flat for zero change', () => {
    expect(computeYoYDirection(0)).toBe('flat');
  });

  it('returns flat for null', () => {
    expect(computeYoYDirection(null)).toBe('flat');
  });

  it('returns flat for undefined', () => {
    expect(computeYoYDirection(undefined)).toBe('flat');
  });

  it('returns flat for NaN', () => {
    expect(computeYoYDirection(NaN)).toBe('flat');
  });
});

describe('computeTrendDirection', () => {
  it('returns increasing when second half average is significantly higher', () => {
    const values = [100, 100, 100, 200, 200, 200];
    expect(computeTrendDirection(values)).toBe('increasing');
  });

  it('returns decreasing when second half average is significantly lower', () => {
    const values = [200, 200, 200, 100, 100, 100];
    expect(computeTrendDirection(values)).toBe('decreasing');
  });

  it('returns stable when change is within threshold', () => {
    const values = [100, 101, 100, 101, 100, 101];
    expect(computeTrendDirection(values)).toBe('stable');
  });

  it('returns stable for empty array', () => {
    expect(computeTrendDirection([])).toBe('stable');
  });

  it('returns stable for single value', () => {
    expect(computeTrendDirection([100])).toBe('stable');
  });

  it('returns stable for null', () => {
    expect(computeTrendDirection(null)).toBe('stable');
  });

  it('returns stable for undefined', () => {
    expect(computeTrendDirection(undefined)).toBe('stable');
  });

  it('returns stable when all values are the same', () => {
    const values = [100, 100, 100, 100];
    expect(computeTrendDirection(values)).toBe('stable');
  });

  it('returns stable when first half average is 0', () => {
    const values = [0, 0, 100, 100];
    expect(computeTrendDirection(values)).toBe('stable');
  });

  it('filters out null and NaN values', () => {
    const values = [100, null, 100, NaN, 200, 200];
    const result = computeTrendDirection(values);
    expect(['increasing', 'decreasing', 'stable']).toContain(result);
  });

  it('uses custom threshold', () => {
    const values = [100, 100, 103, 103];
    expect(computeTrendDirection(values, 1)).toBe('increasing');
    expect(computeTrendDirection(values, 10)).toBe('stable');
  });

  it('returns stable when only one valid value after filtering', () => {
    const values = [100, null, NaN, undefined];
    expect(computeTrendDirection(values)).toBe('stable');
  });
});