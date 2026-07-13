const { getAllMetrics } = require('../repositories/scorecardRepository');

const RAG_STATUSES = ['Green', 'Amber', 'Red'];

const validateRagStatus = (status) => {
  return RAG_STATUSES.includes(status) ? status : 'Red';
};

const computeVariance = (value, target) => {
  if (target === 0) {
    return 0;
  }
  return Math.round(((value - target) / target) * 10000) / 100;
};

const computeRagStatus = (value, target, currentRag) => {
  if (target === 0) {
    return validateRagStatus(currentRag);
  }

  const ratio = value / target;

  if (ratio >= 0.95) {
    return 'Green';
  } else if (ratio >= 0.80) {
    return 'Amber';
  }
  return 'Red';
};

const enrichMetric = (metric) => {
  const variancePct = computeVariance(metric.value, metric.target);
  const computedRag = computeRagStatus(metric.value, metric.target, metric.rag_status);
  const validatedRag = validateRagStatus(metric.rag_status);

  return {
    id: metric.id,
    metric_name: metric.metric_name,
    value: metric.value,
    target: metric.target,
    rag_status: validatedRag,
    computed_rag_status: computedRag,
    trend: metric.trend,
    description: metric.description,
    variance: Math.round((metric.value - metric.target) * 100) / 100,
    variance_pct: variancePct,
    on_target: metric.value >= metric.target,
  };
};

const getScorecard = () => {
  try {
    const metrics = getAllMetrics();

    const enrichedMetrics = metrics.map(enrichMetric);

    const totalMetrics = enrichedMetrics.length;
    const onTargetCount = enrichedMetrics.filter((m) => m.on_target).length;
    const offTargetCount = totalMetrics - onTargetCount;

    const ragSummary = {
      Green: 0,
      Amber: 0,
      Red: 0,
    };

    for (const metric of enrichedMetrics) {
      const status = metric.rag_status;
      if (ragSummary[status] !== undefined) {
        ragSummary[status] += 1;
      }
    }

    const trendSummary = {
      improving: 0,
      stable: 0,
      declining: 0,
    };

    for (const metric of enrichedMetrics) {
      const trend = metric.trend;
      if (trendSummary[trend] !== undefined) {
        trendSummary[trend] += 1;
      }
    }

    return {
      totalMetrics,
      onTargetCount,
      offTargetCount,
      ragSummary,
      trendSummary,
      metrics: enrichedMetrics,
    };
  } catch (err) {
    console.error('Error in scorecardService.getScorecard:', err.message);
    throw err;
  }
};

module.exports = { getScorecard };