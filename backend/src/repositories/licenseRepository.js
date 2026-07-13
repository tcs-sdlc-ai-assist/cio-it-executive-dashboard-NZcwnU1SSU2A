const { db } = require('../db/database');

const getAllLicensesStmt = db.prepare('SELECT * FROM license_spend');

const getAllLicenses = () => {
  try {
    const rows = getAllLicensesStmt.all();

    return rows.map((row) => ({
      id: row.id,
      vendor: row.vendor,
      cost: row.cost,
      percentage: row.percentage,
      yoy_change: row.yoy_change,
    }));
  } catch (err) {
    console.error('Error fetching all license spend data:', err.message);
    throw err;
  }
};

const getLicenseSummary = () => {
  try {
    const rows = getAllLicensesStmt.all();

    const totalCost = rows.reduce((sum, row) => sum + row.cost, 0);
    const totalPercentage = rows.reduce((sum, row) => sum + row.percentage, 0);

    return {
      totalCost,
      totalPercentage,
      vendors: rows.map((row) => ({
        id: row.id,
        vendor: row.vendor,
        cost: row.cost,
        percentage: row.percentage,
        yoy_change: row.yoy_change,
      })),
    };
  } catch (err) {
    console.error('Error fetching license spend summary:', err.message);
    throw err;
  }
};

module.exports = { getAllLicenses, getLicenseSummary };