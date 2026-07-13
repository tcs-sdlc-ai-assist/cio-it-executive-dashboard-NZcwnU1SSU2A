const { getCostByWorkforceType, getCostByLocation, getManpowerSummary } = require('../repositories/manpowerRepository');

const computePercentage = (value, total) => {
  if (total === 0) {
    return 0;
  }
  return Math.round((value / total) * 10000) / 100;
};

const computeCostPerHead = (cost, headcount) => {
  if (headcount === 0) {
    return 0;
  }
  return Math.round((cost / headcount) * 100) / 100;
};

const enrichWorkforceType = (type, totalCost, totalHeadcount) => {
  const costShare = computePercentage(type.total_cost, totalCost);
  const headcountShare = computePercentage(type.total_headcount, totalHeadcount);
  const costPerHead = computeCostPerHead(type.total_cost, type.total_headcount);

  const enrichedLocations = type.locations.map((loc) => ({
    location: loc.location,
    cost: loc.cost,
    headcount: loc.headcount,
    cost_pct: computePercentage(loc.cost, type.total_cost),
    headcount_pct: computePercentage(loc.headcount, type.total_headcount),
    cost_per_head: computeCostPerHead(loc.cost, loc.headcount),
  }));

  return {
    workforce_type: type.workforce_type,
    total_cost: type.total_cost,
    total_headcount: type.total_headcount,
    cost_share_pct: costShare,
    headcount_share_pct: headcountShare,
    cost_per_head: costPerHead,
    locations: enrichedLocations,
  };
};

const enrichLocation = (location, totalCost, totalHeadcount) => {
  const costShare = computePercentage(location.total_cost, totalCost);
  const headcountShare = computePercentage(location.total_headcount, totalHeadcount);
  const costPerHead = computeCostPerHead(location.total_cost, location.total_headcount);

  const enrichedWorkforceTypes = location.workforce_types.map((wt) => ({
    workforce_type: wt.workforce_type,
    cost: wt.cost,
    headcount: wt.headcount,
    cost_pct: computePercentage(wt.cost, location.total_cost),
    headcount_pct: computePercentage(wt.headcount, location.total_headcount),
    cost_per_head: computeCostPerHead(wt.cost, wt.headcount),
  }));

  return {
    location: location.location,
    total_cost: location.total_cost,
    total_headcount: location.total_headcount,
    cost_share_pct: costShare,
    headcount_share_pct: headcountShare,
    cost_per_head: costPerHead,
    workforce_types: enrichedWorkforceTypes,
  };
};

const getManpowerCost = () => {
  try {
    const summary = getManpowerSummary();
    const byWorkforceType = getCostByWorkforceType();
    const byLocation = getCostByLocation();

    const totalCost = summary.totalCost;
    const totalHeadcount = summary.totalHeadcount;

    const enrichedByWorkforceType = byWorkforceType.map((type) =>
      enrichWorkforceType(type, totalCost, totalHeadcount)
    );

    const enrichedByLocation = byLocation.map((location) =>
      enrichLocation(location, totalCost, totalHeadcount)
    );

    const overallCostPerHead = computeCostPerHead(totalCost, totalHeadcount);

    const enrichedBreakdown = summary.breakdown.map((item) => ({
      id: item.id,
      workforce_type: item.workforce_type,
      location: item.location,
      cost: item.cost,
      headcount: item.headcount,
      cost_share_pct: computePercentage(item.cost, totalCost),
      headcount_share_pct: computePercentage(item.headcount, totalHeadcount),
      cost_per_head: computeCostPerHead(item.cost, item.headcount),
    }));

    return {
      totalCost,
      totalHeadcount,
      costPerHead: overallCostPerHead,
      byWorkforceType: enrichedByWorkforceType,
      byLocation: enrichedByLocation,
      breakdown: enrichedBreakdown,
    };
  } catch (err) {
    console.error('Error in manpowerService.getManpowerCost:', err.message);
    throw err;
  }
};

module.exports = { getManpowerCost };