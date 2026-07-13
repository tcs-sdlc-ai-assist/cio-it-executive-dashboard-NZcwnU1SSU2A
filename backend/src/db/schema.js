const { db } = require('./database');

const CREATE_SCORECARD_METRICS = `
  CREATE TABLE IF NOT EXISTS scorecard_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    metric_name TEXT NOT NULL,
    value REAL NOT NULL,
    target REAL NOT NULL,
    rag_status TEXT NOT NULL,
    trend TEXT NOT NULL,
    description TEXT
  )
`;

const CREATE_FINANCIAL_OVERVIEW = `
  CREATE TABLE IF NOT EXISTS financial_overview (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    budget REAL NOT NULL,
    actuals REAL NOT NULL,
    forecast REAL NOT NULL,
    variance REAL NOT NULL,
    spend_type TEXT NOT NULL
  )
`;

const CREATE_LICENSE_SPEND = `
  CREATE TABLE IF NOT EXISTS license_spend (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vendor TEXT NOT NULL,
    cost REAL NOT NULL,
    percentage REAL NOT NULL,
    yoy_change REAL NOT NULL
  )
`;

const CREATE_VENDORS = `
  CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    annual_spend REAL NOT NULL,
    contract_value REAL NOT NULL,
    spend_variance REAL NOT NULL,
    dependency_risk TEXT NOT NULL,
    category TEXT NOT NULL
  )
`;

const CREATE_SUPPLIERS = `
  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    spend REAL NOT NULL,
    procurement_category TEXT NOT NULL,
    contract_status TEXT NOT NULL,
    savings_delivered REAL NOT NULL
  )
`;

const CREATE_SUPPLIER_TRENDS = `
  CREATE TABLE IF NOT EXISTS supplier_trends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_id INTEGER NOT NULL,
    month TEXT NOT NULL,
    amount REAL NOT NULL,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  )
`;

const CREATE_STRATEGIC_GOALS = `
  CREATE TABLE IF NOT EXISTS strategic_goals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pillar TEXT NOT NULL,
    goal TEXT NOT NULL,
    target_milestone TEXT NOT NULL,
    progress_pct REAL NOT NULL,
    benefits_realized TEXT
  )
`;

const CREATE_TRANSFORMATION_PROGRAMS = `
  CREATE TABLE IF NOT EXISTS transformation_programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    budget REAL NOT NULL,
    actual_spend REAL NOT NULL,
    milestone_progress REAL NOT NULL,
    benefits_realized TEXT,
    key_risks TEXT,
    rag_status TEXT NOT NULL
  )
`;

const CREATE_TRANSFORMATION_BUDGET = `
  CREATE TABLE IF NOT EXISTS transformation_budget (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    program_id INTEGER NOT NULL,
    approved_budget REAL NOT NULL,
    actual_spend REAL NOT NULL,
    forecast_to_complete REAL NOT NULL,
    variance REAL NOT NULL,
    benefit_realization REAL NOT NULL,
    FOREIGN KEY (program_id) REFERENCES transformation_programs(id)
  )
`;

const CREATE_MANPOWER_COSTS = `
  CREATE TABLE IF NOT EXISTS manpower_costs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workforce_type TEXT NOT NULL,
    location TEXT NOT NULL,
    cost REAL NOT NULL,
    headcount INTEGER NOT NULL
  )
`;

const TABLES = [
  CREATE_SCORECARD_METRICS,
  CREATE_FINANCIAL_OVERVIEW,
  CREATE_LICENSE_SPEND,
  CREATE_VENDORS,
  CREATE_SUPPLIERS,
  CREATE_SUPPLIER_TRENDS,
  CREATE_STRATEGIC_GOALS,
  CREATE_TRANSFORMATION_PROGRAMS,
  CREATE_TRANSFORMATION_BUDGET,
  CREATE_MANPOWER_COSTS,
];

const initializeSchema = () => {
  try {
    db.transaction(() => {
      for (const statement of TABLES) {
        db.exec(statement);
      }
    })();
    console.log('Database schema initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize database schema:', err.message);
    throw err;
  }
};

module.exports = { initializeSchema };