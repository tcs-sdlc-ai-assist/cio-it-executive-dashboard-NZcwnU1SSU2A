const request = require('supertest');
const app = require('../src/app');
const { db } = require('../src/db/database');
const { initializeSchema } = require('../src/db/schema');

beforeAll(() => {
  initializeSchema();

  const insertGoal = db.prepare(`
    INSERT INTO strategic_goals (pillar, goal, target_milestone, progress_pct, benefits_realized)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertProgram = db.prepare(`
    INSERT INTO transformation_programs (name, budget, actual_spend, milestone_progress, benefits_realized, key_risks, rag_status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTransBudget = db.prepare(`
    INSERT INTO transformation_budget (program_id, approved_budget, actual_spend, forecast_to_complete, variance, benefit_realization)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    db.exec('DELETE FROM transformation_budget');
    db.exec('DELETE FROM transformation_programs');
    db.exec('DELETE FROM strategic_goals');

    insertGoal.run('Digital Transformation', 'Migrate 80% of workloads to cloud', 'Q4 2025', 62.0, 'Reduced infrastructure costs by 18%');
    insertGoal.run('Cybersecurity', 'Achieve ISO 27001 certification', 'Q2 2025', 78.0, 'Improved security posture score from 72 to 88');
    insertGoal.run('Data & Analytics', 'Implement enterprise data platform', 'Q3 2025', 45.0, 'Enabled self-service analytics for 3 business units');
    insertGoal.run('Operational Excellence', 'Reduce incident resolution time by 50%', 'Q1 2025', 85.0, 'Resolution time reduced from 4.6h to 2.3h');
    insertGoal.run('Workforce Enablement', 'Deploy modern workplace for all employees', 'Q2 2025', 70.0, 'Employee satisfaction improved by 12%');

    insertProgram.run(
      'Cloud Migration Program',
      15000000, 9200000, 62.0,
      'Infrastructure cost reduction of $2.7M annually',
      'Vendor lock-in risk; Legacy application compatibility; Skills gap in cloud-native development',
      'Amber'
    );
    insertProgram.run(
      'ERP Modernization',
      22000000, 8800000, 40.0,
      'Streamlined procurement process saving 15% cycle time',
      'Data migration complexity; Change management resistance; Integration with legacy systems',
      'Red'
    );
    insertProgram.run(
      'Digital Workplace Transformation',
      8000000, 5600000, 70.0,
      'Employee productivity improved by 20%; Collaboration tool adoption at 92%',
      'User adoption challenges; Security concerns with BYOD; Network bandwidth constraints',
      'Green'
    );

    insertTransBudget.run(1, 15000000, 9200000, 14500000, 500000, 65.0);
    insertTransBudget.run(2, 22000000, 8800000, 23500000, -1500000, 30.0);
    insertTransBudget.run(3, 8000000, 5600000, 7800000, 200000, 80.0);
  })();
});

afterAll(() => {
  db.transaction(() => {
    db.exec('DELETE FROM transformation_budget');
    db.exec('DELETE FROM transformation_programs');
    db.exec('DELETE FROM strategic_goals');
  })();
});

describe('GET /api/transformation/midterm', () => {
  it('should return 200 with mid-term plan data', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return totalGoals, avgProgress, statusSummary, byPillar, and goals', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const data = res.body.data;

    expect(data).toHaveProperty('totalGoals');
    expect(data).toHaveProperty('avgProgress');
    expect(data).toHaveProperty('statusSummary');
    expect(data).toHaveProperty('byPillar');
    expect(data).toHaveProperty('goals');
    expect(typeof data.totalGoals).toBe('number');
    expect(typeof data.avgProgress).toBe('number');
  });

  it('should return correct totalGoals count', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const data = res.body.data;

    expect(data.totalGoals).toBe(5);
  });

  it('should return goals as an array with all required fields', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const goals = res.body.data.goals;

    expect(Array.isArray(goals)).toBe(true);
    expect(goals.length).toBe(5);

    for (const goal of goals) {
      expect(goal).toHaveProperty('id');
      expect(goal).toHaveProperty('pillar');
      expect(goal).toHaveProperty('goal');
      expect(goal).toHaveProperty('target_milestone');
      expect(goal).toHaveProperty('progress_pct');
      expect(goal).toHaveProperty('benefits_realized');
      expect(goal).toHaveProperty('progress_status');
      expect(goal).toHaveProperty('remaining_pct');
      expect(typeof goal.progress_pct).toBe('number');
      expect(typeof goal.remaining_pct).toBe('number');
    }
  });

  it('should compute progress_status correctly based on progress_pct', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const goals = res.body.data.goals;

    for (const goal of goals) {
      if (goal.progress_pct >= 75) {
        expect(goal.progress_status).toBe('On Track');
      } else if (goal.progress_pct >= 50) {
        expect(goal.progress_status).toBe('At Risk');
      } else {
        expect(goal.progress_status).toBe('Behind');
      }
    }
  });

  it('should compute remaining_pct correctly', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const goals = res.body.data.goals;

    for (const goal of goals) {
      const expectedRemaining = Math.round((100 - goal.progress_pct) * 100) / 100;
      expect(goal.remaining_pct).toBe(expectedRemaining);
    }
  });

  it('should return correct statusSummary counts', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const statusSummary = res.body.data.statusSummary;

    expect(statusSummary).toHaveProperty('On Track');
    expect(statusSummary).toHaveProperty('At Risk');
    expect(statusSummary).toHaveProperty('Behind');
    expect(typeof statusSummary['On Track']).toBe('number');
    expect(typeof statusSummary['At Risk']).toBe('number');
    expect(typeof statusSummary['Behind']).toBe('number');
    expect(statusSummary['On Track'] + statusSummary['At Risk'] + statusSummary['Behind']).toBe(5);
  });

  it('should return byPillar as an array with pillar details', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const byPillar = res.body.data.byPillar;

    expect(Array.isArray(byPillar)).toBe(true);
    expect(byPillar.length).toBe(5);

    for (const pillar of byPillar) {
      expect(pillar).toHaveProperty('pillar');
      expect(pillar).toHaveProperty('goal_count');
      expect(pillar).toHaveProperty('avg_progress');
      expect(typeof pillar.pillar).toBe('string');
      expect(typeof pillar.goal_count).toBe('number');
      expect(typeof pillar.avg_progress).toBe('number');
    }
  });

  it('should compute avgProgress correctly', async () => {
    const res = await request(app).get('/api/transformation/midterm');

    const data = res.body.data;
    const goals = data.goals;

    const expectedAvg = goals.length > 0
      ? Math.round((goals.reduce((sum, g) => sum + g.progress_pct, 0) / goals.length) * 100) / 100
      : 0;

    expect(data.avgProgress).toBe(expectedAvg);
  });
});

describe('GET /api/transformation/programs', () => {
  it('should return 200 with transformation programs data', async () => {
    const res = await request(app).get('/api/transformation/programs');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return 3 programs by default', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;

    expect(data).toHaveProperty('programCount');
    expect(data.programCount).toBe(3);
    expect(Array.isArray(data.programs)).toBe(true);
    expect(data.programs.length).toBe(3);
  });

  it('should return programs with all required fields', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const programs = res.body.data.programs;

    for (const program of programs) {
      expect(program).toHaveProperty('id');
      expect(program).toHaveProperty('name');
      expect(program).toHaveProperty('budget');
      expect(program).toHaveProperty('actual_spend');
      expect(program).toHaveProperty('milestone_progress');
      expect(program).toHaveProperty('benefits_realized');
      expect(program).toHaveProperty('key_risks');
      expect(program).toHaveProperty('rag_status');
      expect(program).toHaveProperty('burn_rate');
      expect(program).toHaveProperty('budget_share_pct');
      expect(program).toHaveProperty('remaining_budget');
      expect(program).toHaveProperty('over_budget');
      expect(typeof program.id).toBe('number');
      expect(typeof program.name).toBe('string');
      expect(typeof program.budget).toBe('number');
      expect(typeof program.actual_spend).toBe('number');
      expect(typeof program.burn_rate).toBe('number');
      expect(typeof program.over_budget).toBe('boolean');
    }
  });

  it('should return summary fields in the response', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;

    expect(data).toHaveProperty('totalBudget');
    expect(data).toHaveProperty('totalActualSpend');
    expect(data).toHaveProperty('totalRemainingBudget');
    expect(data).toHaveProperty('overallBurnRate');
    expect(data).toHaveProperty('programCount');
    expect(data).toHaveProperty('ragSummary');
    expect(typeof data.totalBudget).toBe('number');
    expect(typeof data.totalActualSpend).toBe('number');
    expect(typeof data.totalRemainingBudget).toBe('number');
    expect(typeof data.overallBurnRate).toBe('number');
  });

  it('should return correct totalBudget sum', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;
    const expectedTotalBudget = 15000000 + 22000000 + 8000000;

    expect(data.totalBudget).toBe(expectedTotalBudget);
  });

  it('should return correct totalActualSpend sum', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;
    const expectedTotalActualSpend = 9200000 + 8800000 + 5600000;

    expect(data.totalActualSpend).toBe(expectedTotalActualSpend);
  });

  it('should compute totalRemainingBudget correctly', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;
    const expectedRemaining = Math.round((data.totalBudget - data.totalActualSpend) * 100) / 100;

    expect(data.totalRemainingBudget).toBe(expectedRemaining);
  });

  it('should compute burn_rate correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const programs = res.body.data.programs;

    for (const program of programs) {
      const expectedBurnRate = program.budget === 0
        ? 0
        : Math.round((program.actual_spend / program.budget) * 10000) / 100;

      expect(program.burn_rate).toBe(expectedBurnRate);
    }
  });

  it('should compute overallBurnRate correctly', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;
    const expectedOverallBurnRate = data.totalBudget === 0
      ? 0
      : Math.round((data.totalActualSpend / data.totalBudget) * 10000) / 100;

    expect(data.overallBurnRate).toBe(expectedOverallBurnRate);
  });

  it('should correctly flag over_budget programs', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const programs = res.body.data.programs;

    for (const program of programs) {
      if (program.actual_spend > program.budget) {
        expect(program.over_budget).toBe(true);
      } else {
        expect(program.over_budget).toBe(false);
      }
    }
  });

  it('should return correct ragSummary counts', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const ragSummary = res.body.data.ragSummary;

    expect(ragSummary).toHaveProperty('Green');
    expect(ragSummary).toHaveProperty('Amber');
    expect(ragSummary).toHaveProperty('Red');
    expect(typeof ragSummary.Green).toBe('number');
    expect(typeof ragSummary.Amber).toBe('number');
    expect(typeof ragSummary.Red).toBe('number');
    expect(ragSummary.Green + ragSummary.Amber + ragSummary.Red).toBe(3);
  });

  it('should return valid RAG status values for each program', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const validRagStatuses = ['Green', 'Amber', 'Red'];
    const programs = res.body.data.programs;

    for (const program of programs) {
      expect(validRagStatuses).toContain(program.rag_status);
    }
  });

  it('should support limit query param', async () => {
    const res = await request(app).get('/api/transformation/programs?limit=2');

    expect(res.status).toBe(200);

    const data = res.body.data;

    expect(data.programs.length).toBe(2);
    expect(data.programCount).toBe(2);
  });

  it('should return programs sorted by budget DESC', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const programs = res.body.data.programs;

    for (let i = 1; i < programs.length; i++) {
      expect(programs[i - 1].budget).toBeGreaterThanOrEqual(programs[i].budget);
    }
  });

  it('should compute budget_share_pct correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const data = res.body.data;
    const programs = data.programs;

    for (const program of programs) {
      const expectedShare = data.totalBudget > 0
        ? Math.round((program.budget / data.totalBudget) * 10000) / 100
        : 0;

      expect(program.budget_share_pct).toBe(expectedShare);
    }
  });

  it('should compute remaining_budget correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/programs');

    const programs = res.body.data.programs;

    for (const program of programs) {
      const expectedRemaining = Math.round((program.budget - program.actual_spend) * 100) / 100;
      expect(program.remaining_budget).toBe(expectedRemaining);
    }
  });
});

describe('GET /api/transformation/budget', () => {
  it('should return 200 with budget tracking data', async () => {
    const res = await request(app).get('/api/transformation/budget');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return summary fields in the response', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;

    expect(data).toHaveProperty('totalApprovedBudget');
    expect(data).toHaveProperty('totalActualSpend');
    expect(data).toHaveProperty('totalForecastToComplete');
    expect(data).toHaveProperty('totalVariance');
    expect(data).toHaveProperty('burnRate');
    expect(data).toHaveProperty('overBudgetCount');
    expect(data).toHaveProperty('underBudgetCount');
    expect(data).toHaveProperty('avgBenefitRealization');
    expect(data).toHaveProperty('programs');
    expect(typeof data.totalApprovedBudget).toBe('number');
    expect(typeof data.totalActualSpend).toBe('number');
    expect(typeof data.totalForecastToComplete).toBe('number');
    expect(typeof data.totalVariance).toBe('number');
    expect(typeof data.burnRate).toBe('number');
  });

  it('should return correct totalApprovedBudget sum', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;
    const expectedTotal = 15000000 + 22000000 + 8000000;

    expect(data.totalApprovedBudget).toBe(expectedTotal);
  });

  it('should return correct totalActualSpend sum', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;
    const expectedTotal = 9200000 + 8800000 + 5600000;

    expect(data.totalActualSpend).toBe(expectedTotal);
  });

  it('should return correct totalForecastToComplete sum', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;
    const expectedTotal = 14500000 + 23500000 + 7800000;

    expect(data.totalForecastToComplete).toBe(expectedTotal);
  });

  it('should return programs as an array with all required fields', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const programs = res.body.data.programs;

    expect(Array.isArray(programs)).toBe(true);
    expect(programs.length).toBe(3);

    for (const program of programs) {
      expect(program).toHaveProperty('id');
      expect(program).toHaveProperty('program_id');
      expect(program).toHaveProperty('program_name');
      expect(program).toHaveProperty('approved_budget');
      expect(program).toHaveProperty('actual_spend');
      expect(program).toHaveProperty('forecast_to_complete');
      expect(program).toHaveProperty('variance');
      expect(program).toHaveProperty('benefit_realization');
      expect(program).toHaveProperty('burn_rate');
      expect(program).toHaveProperty('variance_pct');
      expect(program).toHaveProperty('benefit_realization_pct');
      expect(program).toHaveProperty('over_budget');
      expect(program).toHaveProperty('forecast_variance');
      expect(typeof program.approved_budget).toBe('number');
      expect(typeof program.actual_spend).toBe('number');
      expect(typeof program.forecast_to_complete).toBe('number');
      expect(typeof program.variance).toBe('number');
      expect(typeof program.burn_rate).toBe('number');
      expect(typeof program.over_budget).toBe('boolean');
    }
  });

  it('should compute burnRate correctly', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;
    const expectedBurnRate = data.totalApprovedBudget === 0
      ? 0
      : Math.round((data.totalActualSpend / data.totalApprovedBudget) * 10000) / 100;

    expect(data.burnRate).toBe(expectedBurnRate);
  });

  it('should correctly flag over_budget programs based on forecast_to_complete vs approved_budget', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const programs = res.body.data.programs;

    for (const program of programs) {
      if (program.forecast_to_complete > program.approved_budget) {
        expect(program.over_budget).toBe(true);
      } else {
        expect(program.over_budget).toBe(false);
      }
    }
  });

  it('should return overBudgetCount and underBudgetCount that sum to program count', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;

    expect(data.overBudgetCount + data.underBudgetCount).toBe(data.programs.length);
  });

  it('should compute variance_pct correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const programs = res.body.data.programs;

    for (const program of programs) {
      const expectedVariancePct = program.approved_budget === 0
        ? 0
        : Math.round(((program.approved_budget - program.actual_spend) / program.approved_budget) * 10000) / 100;

      expect(program.variance_pct).toBe(expectedVariancePct);
    }
  });

  it('should compute burn_rate correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const programs = res.body.data.programs;

    for (const program of programs) {
      const expectedBurnRate = program.approved_budget === 0
        ? 0
        : Math.round((program.actual_spend / program.approved_budget) * 10000) / 100;

      expect(program.burn_rate).toBe(expectedBurnRate);
    }
  });

  it('should compute forecast_variance correctly for each program', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const programs = res.body.data.programs;

    for (const program of programs) {
      const expectedForecastVariance = Math.round((program.approved_budget - program.forecast_to_complete) * 100) / 100;
      expect(program.forecast_variance).toBe(expectedForecastVariance);
    }
  });

  it('should compute avgBenefitRealization correctly', async () => {
    const res = await request(app).get('/api/transformation/budget');

    const data = res.body.data;
    const programs = data.programs;

    const expectedAvg = programs.length > 0
      ? Math.round(
        (programs.reduce((sum, p) => sum + p.benefit_realization, 0) / programs.length) * 100
      ) / 100
      : 0;

    expect(data.avgBenefitRealization).toBe(expectedAvg);
  });
});

describe('GET /api/transformation - error cases', () => {
  it('should return 404 for non-existent transformation sub-route', async () => {
    const res = await request(app).get('/api/transformation/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should return 404 for base transformation route without sub-path', async () => {
    const res = await request(app).get('/api/transformation');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should ignore invalid limit param for programs and use default', async () => {
    const res = await request(app).get('/api/transformation/programs?limit=abc');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.programs.length).toBe(3);
  });

  it('should ignore negative limit param for programs and use default', async () => {
    const res = await request(app).get('/api/transformation/programs?limit=-1');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.programs.length).toBe(3);
  });
});