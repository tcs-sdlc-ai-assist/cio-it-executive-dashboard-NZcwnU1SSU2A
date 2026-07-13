const { db } = require('../db/database');

const getAllManpowerStmt = db.prepare('SELECT * FROM manpower_costs');

const getCostByWorkforceType = () => {
  try {
    const rows = getAllManpowerStmt.all();

    const byType = {};

    for (const row of rows) {
      const type = row.workforce_type;
      if (!byType[type]) {
        byType[type] = {
          workforce_type: type,
          total_cost: 0,
          total_headcount: 0,
          locations: [],
        };
      }
      byType[type].total_cost += row.cost;
      byType[type].total_headcount += row.headcount;
      byType[type].locations.push({
        location: row.location,
        cost: row.cost,
        headcount: row.headcount,
      });
    }

    return Object.values(byType);
  } catch (err) {
    console.error('Error fetching manpower cost by workforce type:', err.message);
    throw err;
  }
};

const getCostByLocation = () => {
  try {
    const rows = getAllManpowerStmt.all();

    const byLocation = {};

    for (const row of rows) {
      const loc = row.location;
      if (!byLocation[loc]) {
        byLocation[loc] = {
          location: loc,
          total_cost: 0,
          total_headcount: 0,
          workforce_types: [],
        };
      }
      byLocation[loc].total_cost += row.cost;
      byLocation[loc].total_headcount += row.headcount;
      byLocation[loc].workforce_types.push({
        workforce_type: row.workforce_type,
        cost: row.cost,
        headcount: row.headcount,
      });
    }

    return Object.values(byLocation);
  } catch (err) {
    console.error('Error fetching manpower cost by location:', err.message);
    throw err;
  }
};

const getManpowerSummary = () => {
  try {
    const rows = getAllManpowerStmt.all();

    const totalCost = rows.reduce((sum, row) => sum + row.cost, 0);
    const totalHeadcount = rows.reduce((sum, row) => sum + row.headcount, 0);

    const byType = {};
    const byLocation = {};

    for (const row of rows) {
      const type = row.workforce_type;
      if (!byType[type]) {
        byType[type] = {
          workforce_type: type,
          total_cost: 0,
          total_headcount: 0,
        };
      }
      byType[type].total_cost += row.cost;
      byType[type].total_headcount += row.headcount;

      const loc = row.location;
      if (!byLocation[loc]) {
        byLocation[loc] = {
          location: loc,
          total_cost: 0,
          total_headcount: 0,
        };
      }
      byLocation[loc].total_cost += row.cost;
      byLocation[loc].total_headcount += row.headcount;
    }

    return {
      totalCost,
      totalHeadcount,
      byWorkforceType: Object.values(byType),
      byLocation: Object.values(byLocation),
      breakdown: rows.map((row) => ({
        id: row.id,
        workforce_type: row.workforce_type,
        location: row.location,
        cost: row.cost,
        headcount: row.headcount,
      })),
    };
  } catch (err) {
    console.error('Error fetching manpower summary:', err.message);
    throw err;
  }
};

module.exports = { getCostByWorkforceType, getCostByLocation, getManpowerSummary };