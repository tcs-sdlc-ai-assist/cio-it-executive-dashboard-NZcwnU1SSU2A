const { getFinancialSummary, getMonthlyBudgetVsActual, getRunVsChangeSpend } = require('../repositories/financialRepository');

const computeVariancePercentage = (budget, actuals) => {
  if (budget === 0) {
    return 0;
  }
  return Math.round(((budget - actuals) / budget) * 10000) / 100;
};

const computeUtilizationPercentage = (budget, actuals) => {
  if (budget === 0) {
    return 0;
  }
  return Math.round((actuals / budget) * 10000) / 100;
};

const enrichCategory = (category) => {
  const variancePct = computeVariancePercentage(category.budget, category.actuals);
  const utilization = computeUtilizationPercentage(category.budget, category.actuals);

  return {
    ...category,
    variance_pct: variancePct,
    utilization_pct: utilization,
    over_budget: category.actuals > category.budget,
  };
};

const getFinancialOverview = () => {
  try {
    const summary = getFinancialSummary();
    const budgetVsActual = getMonthlyBudgetVsActual();
    const runVsChange = getRunVsChangeSpend();

    const enrichedCategories = summary.categories.map(enrichCategory);

    const totalVariancePct = computeVariancePercentage(summary.totalBudget, summary.totalActuals);
    const totalUtilization = computeUtilizationPercentage(summary.totalBudget, summary.totalActuals);

    const overBudgetCategories = enrichedCategories.filter((c) => c.over_budget);
    const underBudgetCategories = enrichedCategories.filter((c) => !c.over_budget);

    const enrichedRunVsChange = runVsChange.map((spendType) => {
      const variancePct = computeVariancePercentage(spendType.totalBudget, spendType.totalActuals);
      const utilization = computeUtilizationPercentage(spendType.totalBudget, spendType.totalActuals);
      const budgetShare = summary.totalBudget > 0
        ? Math.round((spendType.totalBudget / summary.totalBudget) * 10000) / 100
        : 0;

      return {
        ...spendType,
        variance_pct: variancePct,
        utilization_pct: utilization,
        budget_share_pct: budgetShare,
        categories: spendType.categories.map(enrichCategory),
      };
    });

    const enrichedBudgetVsActual = budgetVsActual.map((item) => {
      const variancePct = computeVariancePercentage(item.budget, item.actuals);
      const utilization = computeUtilizationPercentage(item.budget, item.actuals);

      return {
        ...item,
        variance_pct: variancePct,
        utilization_pct: utilization,
        over_budget: item.actuals > item.budget,
      };
    });

    return {
      totalBudget: summary.totalBudget,
      totalActuals: summary.totalActuals,
      totalForecast: summary.totalForecast,
      totalVariance: summary.totalVariance,
      totalVariancePct: totalVariancePct,
      totalUtilizationPct: totalUtilization,
      overBudgetCount: overBudgetCategories.length,
      underBudgetCount: underBudgetCategories.length,
      categories: enrichedCategories,
      budgetVsActual: enrichedBudgetVsActual,
      runVsChange: enrichedRunVsChange,
    };
  } catch (err) {
    console.error('Error in financialService.getFinancialOverview:', err.message);
    throw err;
  }
};

module.exports = { getFinancialOverview };