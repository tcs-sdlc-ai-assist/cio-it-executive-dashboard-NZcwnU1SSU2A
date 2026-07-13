const { db } = require('../db/database');

const getAllMetricsStmt = db.prepare('SELECT * FROM scorecard_metrics');
const getMetricByNameStmt = db.prepare('SELECT * FROM scorecard_metrics WHERE metric_name = ?');

const getAllMetrics = () => {
  try {
    return getAllMetricsStmt.all();
  } catch (err) {
    console.error('Error fetching all scorecard metrics:', err.message);
    throw err;
  }
};

const getMetricByName = (name) => {
  try {
    return getMetricByNameStmt.get(name);
  } catch (err) {
    console.error(`Error fetching scorecard metric by name "${name}":`, err.message);
    throw err;
  }
};

module.exports = { getAllMetrics, getMetricByName };