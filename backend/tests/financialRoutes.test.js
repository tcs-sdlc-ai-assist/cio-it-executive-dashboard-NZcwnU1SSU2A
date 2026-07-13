const request = require('supertest');
const app = require('../src/app');
const { db } = require('../src/db/database');
const { initializeSchema } = require('../src/db/schema');

beforeAll(() => {
  initializeSchema();

  const insertFinancial = db.prepare(`
    INSERT INTO financial_overview (category, budget, actuals, forecast, variance, spend_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    db.exec('DELETE FROM financial_overview');

    insertFinancial.run('Infrastructure', 12500000, 11800000, 12300000, 700000, 'CapEx');
    insertFinancial.run('Applications', 8200000, 8500000, 8700000, -300000, 'OpEx');
    insertFinancial.run('Security', 4500000, 4200000, 4400000, 300000, 'OpEx');
    insertFinancial.run('Cloud Services', 6800000, 7100000, 7400000, -300000, 'OpEx');
  })();
});

afterAll(() => {
  db.exec('DELETE FROM financial_overview');
});

describe('GET /api/financial', () => {
  it('should return 200 with financial summary data', async () => {
    const res = await request(app).get('/api/financial');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return total budget, actuals, forecast, and variance', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(data).toHaveProperty('totalBudget');
    expect(data).toHaveProperty('totalActuals');
    expect(data).toHaveProperty('totalForecast');
    expect(data).toHaveProperty('totalVariance');
    expect(typeof data.totalBudget).toBe('number');
    expect(typeof data.totalActuals).toBe('number');
    expect(typeof data.totalForecast).toBe('number');
    expect(typeof data.totalVariance).toBe('number');
  });

  it('should return correct total budget sum', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;
    const expectedTotalBudget = 12500000 + 8200000 + 4500000 + 6800000;

    expect(data.totalBudget).toBe(expectedTotalBudget);
  });

  it('should return correct total actuals sum', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;
    const expectedTotalActuals = 11800000 + 8500000 + 4200000 + 7100000;

    expect(data.totalActuals).toBe(expectedTotalActuals);
  });

  it('should return categories as an array', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(Array.isArray(data.categories)).toBe(true);
    expect(data.categories.length).toBe(4);
  });

  it('should return categories with all required fields', async () => {
    const res = await request(app).get('/api/financial');

    const categories = res.body.data.categories;

    for (const category of categories) {
      expect(category).toHaveProperty('id');
      expect(category).toHaveProperty('category');
      expect(category).toHaveProperty('budget');
      expect(category).toHaveProperty('actuals');
      expect(category).toHaveProperty('forecast');
      expect(category).toHaveProperty('variance');
      expect(category).toHaveProperty('spend_type');
      expect(category).toHaveProperty('variance_pct');
      expect(category).toHaveProperty('utilization_pct');
      expect(category).toHaveProperty('over_budget');
    }
  });

  it('should return budgetVsActual as an array with budget and actuals fields', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(Array.isArray(data.budgetVsActual)).toBe(true);
    expect(data.budgetVsActual.length).toBe(4);

    for (const item of data.budgetVsActual) {
      expect(item).toHaveProperty('category');
      expect(item).toHaveProperty('budget');
      expect(item).toHaveProperty('actuals');
      expect(item).toHaveProperty('forecast');
      expect(item).toHaveProperty('variance');
      expect(item).toHaveProperty('variance_pct');
      expect(item).toHaveProperty('utilization_pct');
      expect(item).toHaveProperty('over_budget');
      expect(typeof item.budget).toBe('number');
      expect(typeof item.actuals).toBe('number');
    }
  });

  it('should compute variance correctly for each category', async () => {
    const res = await request(app).get('/api/financial');

    const categories = res.body.data.categories;

    for (const category of categories) {
      const expectedVariancePct = category.budget === 0
        ? 0
        : Math.round(((category.budget - category.actuals) / category.budget) * 10000) / 100;

      expect(category.variance_pct).toBe(expectedVariancePct);
    }
  });

  it('should compute utilization percentage correctly for each category', async () => {
    const res = await request(app).get('/api/financial');

    const categories = res.body.data.categories;

    for (const category of categories) {
      const expectedUtilization = category.budget === 0
        ? 0
        : Math.round((category.actuals / category.budget) * 10000) / 100;

      expect(category.utilization_pct).toBe(expectedUtilization);
    }
  });

  it('should correctly flag over_budget categories', async () => {
    const res = await request(app).get('/api/financial');

    const categories = res.body.data.categories;

    for (const category of categories) {
      if (category.actuals > category.budget) {
        expect(category.over_budget).toBe(true);
      } else {
        expect(category.over_budget).toBe(false);
      }
    }
  });

  it('should return overBudgetCount and underBudgetCount', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(data).toHaveProperty('overBudgetCount');
    expect(data).toHaveProperty('underBudgetCount');
    expect(typeof data.overBudgetCount).toBe('number');
    expect(typeof data.underBudgetCount).toBe('number');
    expect(data.overBudgetCount + data.underBudgetCount).toBe(data.categories.length);
  });

  it('should return runVsChange as an array grouped by spend_type', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(Array.isArray(data.runVsChange)).toBe(true);
    expect(data.runVsChange.length).toBeGreaterThan(0);

    for (const spendType of data.runVsChange) {
      expect(spendType).toHaveProperty('spend_type');
      expect(spendType).toHaveProperty('totalBudget');
      expect(spendType).toHaveProperty('totalActuals');
      expect(spendType).toHaveProperty('totalForecast');
      expect(spendType).toHaveProperty('totalVariance');
      expect(spendType).toHaveProperty('variance_pct');
      expect(spendType).toHaveProperty('utilization_pct');
      expect(spendType).toHaveProperty('budget_share_pct');
      expect(Array.isArray(spendType.categories)).toBe(true);
    }
  });

  it('should return totalVariancePct and totalUtilizationPct as numbers', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;

    expect(data).toHaveProperty('totalVariancePct');
    expect(data).toHaveProperty('totalUtilizationPct');
    expect(typeof data.totalVariancePct).toBe('number');
    expect(typeof data.totalUtilizationPct).toBe('number');
  });

  it('should compute totalVariancePct correctly', async () => {
    const res = await request(app).get('/api/financial');

    const data = res.body.data;
    const expectedVariancePct = data.totalBudget === 0
      ? 0
      : Math.round(((data.totalBudget - data.totalActuals) / data.totalBudget) * 10000) / 100;

    expect(data.totalVariancePct).toBe(expectedVariancePct);
  });
});

describe('GET /api/financial - error cases', () => {
  it('should return 404 for non-existent financial sub-route', async () => {
    const res = await request(app).get('/api/financial/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});