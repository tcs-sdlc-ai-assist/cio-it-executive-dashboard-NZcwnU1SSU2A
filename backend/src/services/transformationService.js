const { getStrategicGoals, getTopPrograms: getTopProgramsFromRepo, getBudgetProgress: getBudgetProgressFromRepo } = require('../repositories/transformationRepository');

const computeBurnRate = (actualSpend, approvedBudget) => {
  if (approvedBudget === 0) {
    return 0;
  }
  return Math.round((actualSpend / approvedBudget) * 10000) / 100;
};

const computeBenefitRealizationPct = (benefitRealization, target = 100) => {
  if (target === 0) {
    return 0;
  }
  return Math.round((benefitRealization / target) * 10000) / 100;
};

const computeVariancePct = (approvedBudget, actualSpend) => {
  if (approvedBudget === 0) {
    return 0;
  }
  return Math.round(((approvedBudget - actualSpend) / approvedBudget) * 10000) / 100;
};

const enrichGoal = (goal) => {
  const progressStatus = goal.progress_pct >= 75
    ? 'On Track'
    : goal.progress_pct >= 50
      ? 'At Risk'
      : 'Behind';

  return {
    ...goal,
    progress_status: progressStatus,
    remaining_pct: Math.round((100 - goal.progress_pct) * 100) / 100,
  };
};

const enrichProgram = (program, totalBudget) => {
  const burnRate = computeBurnRate(program.actual_spend, program.budget);
  const budgetShare = totalBudget > 0
    ? Math.round((program.budget / totalBudget) * 10000) / 100
    : 0;

  return {
    ...program,
    burn_rate: burnRate,
    budget_share_pct: budgetShare,
    remaining_budget: Math.round((program.budget - program.actual_spend) * 100) / 100,
    over_budget: program.actual_spend > program.budget,
  };
};

const getMidTermPlan = () => {
  try {
    const goals = getStrategicGoals();

    const enrichedGoals = goals.map(enrichGoal);

    const totalGoals = enrichedGoals.length;
    const avgProgress = totalGoals > 0
      ? Math.round((enrichedGoals.reduce((sum, g) => sum + g.progress_pct, 0) / totalGoals) * 100) / 100
      : 0;

    const statusSummary = {
      'On Track': 0,
      'At Risk': 0,
      'Behind': 0,
    };

    for (const goal of enrichedGoals) {
      const status = goal.progress_status;
      if (statusSummary[status] !== undefined) {
        statusSummary[status] += 1;
      }
    }

    const pillarSummary = {};

    for (const goal of enrichedGoals) {
      const pillar = goal.pillar;
      if (!pillarSummary[pillar]) {
        pillarSummary[pillar] = {
          pillar,
          goal_count: 0,
          avg_progress: 0,
          total_progress: 0,
        };
      }
      pillarSummary[pillar].goal_count += 1;
      pillarSummary[pillar].total_progress += goal.progress_pct;
    }

    for (const key of Object.keys(pillarSummary)) {
      const p = pillarSummary[key];
      p.avg_progress = p.goal_count > 0
        ? Math.round((p.total_progress / p.goal_count) * 100) / 100
        : 0;
      delete p.total_progress;
    }

    return {
      totalGoals,
      avgProgress,
      statusSummary,
      byPillar: Object.values(pillarSummary),
      goals: enrichedGoals,
    };
  } catch (err) {
    console.error('Error in transformationService.getMidTermPlan:', err.message);
    throw err;
  }
};

const getTopPrograms = (limit = 3) => {
  try {
    const programs = getTopProgramsFromRepo(limit);

    const totalBudget = programs.reduce((sum, p) => sum + p.budget, 0);
    const totalActualSpend = programs.reduce((sum, p) => sum + p.actual_spend, 0);

    const enrichedPrograms = programs.map((program) => enrichProgram(program, totalBudget));

    const ragSummary = {
      Green: 0,
      Amber: 0,
      Red: 0,
    };

    for (const program of enrichedPrograms) {
      const status = program.rag_status;
      if (ragSummary[status] !== undefined) {
        ragSummary[status] += 1;
      }
    }

    const overallBurnRate = computeBurnRate(totalActualSpend, totalBudget);

    return {
      totalBudget,
      totalActualSpend,
      totalRemainingBudget: Math.round((totalBudget - totalActualSpend) * 100) / 100,
      overallBurnRate,
      programCount: enrichedPrograms.length,
      ragSummary,
      programs: enrichedPrograms,
    };
  } catch (err) {
    console.error('Error in transformationService.getTopPrograms:', err.message);
    throw err;
  }
};

const getBudgetProgress = () => {
  try {
    const budgetData = getBudgetProgressFromRepo();

    const enrichedPrograms = budgetData.programs.map((program) => {
      const variancePct = computeVariancePct(program.approved_budget, program.actual_spend);
      const benefitRealizationPct = computeBenefitRealizationPct(program.benefit_realization);

      return {
        ...program,
        variance_pct: variancePct,
        benefit_realization_pct: benefitRealizationPct,
        over_budget: program.forecast_to_complete > program.approved_budget,
        forecast_variance: Math.round((program.approved_budget - program.forecast_to_complete) * 100) / 100,
      };
    });

    const overBudgetCount = enrichedPrograms.filter((p) => p.over_budget).length;
    const underBudgetCount = enrichedPrograms.filter((p) => !p.over_budget).length;

    const avgBenefitRealization = enrichedPrograms.length > 0
      ? Math.round(
        (enrichedPrograms.reduce((sum, p) => sum + p.benefit_realization, 0) / enrichedPrograms.length) * 100
      ) / 100
      : 0;

    return {
      totalApprovedBudget: budgetData.totalApprovedBudget,
      totalActualSpend: budgetData.totalActualSpend,
      totalForecastToComplete: budgetData.totalForecastToComplete,
      totalVariance: budgetData.totalVariance,
      burnRate: budgetData.burnRate,
      overBudgetCount,
      underBudgetCount,
      avgBenefitRealization,
      programs: enrichedPrograms,
    };
  } catch (err) {
    console.error('Error in transformationService.getBudgetProgress:', err.message);
    throw err;
  }
};

module.exports = { getMidTermPlan, getTopPrograms, getBudgetProgress };