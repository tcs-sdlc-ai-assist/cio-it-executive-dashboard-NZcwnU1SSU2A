const { db } = require('../db/database');

const getAllFinancialStmt = db.prepare('SELECT * FROM financial_overview');

const getFinancialSummary = () => {
  try {
    const rows = getAllFinancialStmt.all();

    const totalBudget = rows.reduce((sum, row) => sum + row.budget, 0);
    const totalActuals = rows.reduce((sum, row) => sum + row.actuals, 0);
    const totalForecast = rows.reduce((sum, row) => sum + row.forecast, 0);
    const totalVariance = rows.reduce((sum, row) => sum + row.variance, 0);

    return {
      totalBudget,
      totalActuals,
      totalForecast,
      totalVariance,
      categories: rows.map((row) => ({
        id: row.id,
        category: row.category,
        budget: row.budget,
        actuals: row.actuals,
        forecast: row.forecast,
        variance: row.variance,
        spend_type: row.spend_type,
      })),
    };
  } catch (err) {
    console.error('Error fetching financial summary:', err.message);
    throw err;
  }
};

const getMonthlyBudgetVsActual = () => {
  try {
    const rows = getAllFinancialStmt.all();

    const monthlyData = rows.map((row) => ({
      category: row.category,
      budget: row.budget,
      actuals: row.actuals,
      forecast: row.forecast,
      variance: row.variance,
    }));

    return monthlyData;
  } catch (err) {
    console.error('Error fetching monthly budget vs actual data:', err.message);
    throw err;
  }
};

const getRunVsChangeSpend = () => {
  try {
    const rows = getAllFinancialStmt.all();

    const spendByType = {};

    for (const row of rows) {
      const type = row.spend_type;
      if (!spendByType[type]) {
        spendByType[type] = {
          spend_type: type,
          totalBudget: 0,
          totalActuals: 0,
          totalForecast: 0,
          totalVariance: 0,
          categories: [],
        };
      }
      spendByType[type].totalBudget += row.budget;
      spendByType[type].totalActuals += row.actuals;
      spendByType[type].totalForecast += row.forecast;
      spendByType[type].totalVariance += row.variance;
      spendByType[type].categories.push({
        category: row.category,
        budget: row.budget,
        actuals: row.actuals,
        forecast: row.forecast,
        variance: row.variance,
      });
    }

    return Object.values(spendByType);
  } catch (err) {
    console.error('Error fetching run vs change spend data:', err.message);
    throw err;
  }
};

module.exports = { getFinancialSummary, getMonthlyBudgetVsActual, getRunVsChangeSpend };