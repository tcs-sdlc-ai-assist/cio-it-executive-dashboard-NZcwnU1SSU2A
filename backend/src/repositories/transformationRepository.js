const { db } = require('../db/database');

const getAllStrategicGoalsStmt = db.prepare('SELECT * FROM strategic_goals');
const getAllTransformationProgramsStmt = db.prepare('SELECT * FROM transformation_programs');
const getAllTransformationBudgetStmt = db.prepare(`
  SELECT tb.*, tp.name as program_name
  FROM transformation_budget tb
  JOIN transformation_programs tp ON tp.id = tb.program_id
`);

const getStrategicGoals = () => {
  try {
    const rows = getAllStrategicGoalsStmt.all();

    return rows.map((row) => ({
      id: row.id,
      pillar: row.pillar,
      goal: row.goal,
      target_milestone: row.target_milestone,
      progress_pct: row.progress_pct,
      benefits_realized: row.benefits_realized,
    }));
  } catch (err) {
    console.error('Error fetching strategic goals:', err.message);
    throw err;
  }
};

const getTopPrograms = (limit = 3) => {
  try {
    const stmt = db.prepare('SELECT * FROM transformation_programs ORDER BY budget DESC LIMIT ?');
    const rows = stmt.all(limit);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      budget: row.budget,
      actual_spend: row.actual_spend,
      milestone_progress: row.milestone_progress,
      benefits_realized: row.benefits_realized,
      key_risks: row.key_risks,
      rag_status: row.rag_status,
    }));
  } catch (err) {
    console.error('Error fetching top transformation programs:', err.message);
    throw err;
  }
};

const getBudgetProgress = () => {
  try {
    const rows = getAllTransformationBudgetStmt.all();

    const totalApprovedBudget = rows.reduce((sum, row) => sum + row.approved_budget, 0);
    const totalActualSpend = rows.reduce((sum, row) => sum + row.actual_spend, 0);
    const totalForecastToComplete = rows.reduce((sum, row) => sum + row.forecast_to_complete, 0);
    const totalVariance = rows.reduce((sum, row) => sum + row.variance, 0);

    const burnRate = totalApprovedBudget > 0
      ? Math.round((totalActualSpend / totalApprovedBudget) * 10000) / 100
      : 0;

    return {
      totalApprovedBudget,
      totalActualSpend,
      totalForecastToComplete,
      totalVariance,
      burnRate,
      programs: rows.map((row) => {
        const programBurnRate = row.approved_budget > 0
          ? Math.round((row.actual_spend / row.approved_budget) * 10000) / 100
          : 0;

        return {
          id: row.id,
          program_id: row.program_id,
          program_name: row.program_name,
          approved_budget: row.approved_budget,
          actual_spend: row.actual_spend,
          forecast_to_complete: row.forecast_to_complete,
          variance: row.variance,
          benefit_realization: row.benefit_realization,
          burn_rate: programBurnRate,
        };
      }),
    };
  } catch (err) {
    console.error('Error fetching transformation budget progress:', err.message);
    throw err;
  }
};

module.exports = { getStrategicGoals, getTopPrograms, getBudgetProgress };