const { db } = require('./database');
const { initializeSchema } = require('./schema');

const seedDatabase = () => {
  console.log('Initializing schema...');
  initializeSchema();

  console.log('Seeding database with mock data...');

  try {
    db.transaction(() => {
      // Clear existing data
      db.exec('DELETE FROM supplier_trends');
      db.exec('DELETE FROM transformation_budget');
      db.exec('DELETE FROM scorecard_metrics');
      db.exec('DELETE FROM financial_overview');
      db.exec('DELETE FROM license_spend');
      db.exec('DELETE FROM vendors');
      db.exec('DELETE FROM suppliers');
      db.exec('DELETE FROM strategic_goals');
      db.exec('DELETE FROM transformation_programs');
      db.exec('DELETE FROM manpower_costs');

      // ---- Scorecard Metrics (6 metrics) ----
      const insertScorecard = db.prepare(`
        INSERT INTO scorecard_metrics (metric_name, value, target, rag_status, trend, description)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const scorecardMetrics = [
        ['System Uptime', 99.7, 99.9, 'Amber', 'stable', 'Overall system availability across production environments'],
        ['Incident Resolution Time', 2.3, 4.0, 'Green', 'improving', 'Average time to resolve P1/P2 incidents in hours'],
        ['Project Delivery On-Time', 72.0, 85.0, 'Red', 'declining', 'Percentage of IT projects delivered on or before deadline'],
        ['IT Spend vs Budget', 98.2, 100.0, 'Green', 'stable', 'Actual IT spend as percentage of approved budget'],
        ['Employee Satisfaction', 4.1, 4.5, 'Amber', 'improving', 'IT department employee satisfaction score out of 5'],
        ['Cybersecurity Score', 88.0, 95.0, 'Amber', 'improving', 'Composite cybersecurity posture score out of 100'],
      ];

      for (const metric of scorecardMetrics) {
        insertScorecard.run(...metric);
      }

      // ---- Financial Overview ----
      const insertFinancial = db.prepare(`
        INSERT INTO financial_overview (category, budget, actuals, forecast, variance, spend_type)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const financialData = [
        ['Infrastructure', 12500000, 11800000, 12300000, 700000, 'CapEx'],
        ['Applications', 8200000, 8500000, 8700000, -300000, 'OpEx'],
        ['Security', 4500000, 4200000, 4400000, 300000, 'OpEx'],
        ['Cloud Services', 6800000, 7100000, 7400000, -300000, 'OpEx'],
        ['End User Computing', 3200000, 3000000, 3100000, 200000, 'CapEx'],
        ['Data & Analytics', 5100000, 4800000, 5000000, 300000, 'CapEx'],
        ['Network & Telecom', 2900000, 2850000, 2900000, 50000, 'OpEx'],
        ['IT Governance', 1800000, 1750000, 1800000, 50000, 'OpEx'],
        ['Software Development', 7400000, 7600000, 7800000, -200000, 'CapEx'],
        ['Service Desk', 2100000, 2050000, 2100000, 50000, 'OpEx'],
        ['Disaster Recovery', 1500000, 1400000, 1500000, 100000, 'CapEx'],
        ['Training & Development', 900000, 850000, 900000, 50000, 'OpEx'],
      ];

      for (const row of financialData) {
        insertFinancial.run(...row);
      }

      // ---- License Spend ----
      const insertLicense = db.prepare(`
        INSERT INTO license_spend (vendor, cost, percentage, yoy_change)
        VALUES (?, ?, ?, ?)
      `);

      const licenseData = [
        ['Microsoft', 8500000, 32.1, 5.2],
        ['SAP', 6200000, 23.4, 3.8],
        ['Oracle', 4100000, 15.5, -1.2],
        ['Salesforce', 3200000, 12.1, 8.5],
        ['Cloud (AWS/Azure/GCP)', 3000000, 11.3, 15.3],
        ['Other', 1500000, 5.6, 2.1],
      ];

      for (const row of licenseData) {
        insertLicense.run(...row);
      }

      // ---- Vendors (10 vendors) ----
      const insertVendor = db.prepare(`
        INSERT INTO vendors (name, annual_spend, contract_value, spend_variance, dependency_risk, category)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const vendorData = [
        ['Microsoft', 8500000, 9000000, -500000, 'High', 'Software'],
        ['SAP', 6200000, 6500000, -300000, 'High', 'ERP'],
        ['Oracle', 4100000, 4000000, 100000, 'Medium', 'Database'],
        ['Salesforce', 3200000, 3000000, 200000, 'Medium', 'CRM'],
        ['AWS', 2800000, 3200000, -400000, 'High', 'Cloud'],
        ['Accenture', 5500000, 5800000, -300000, 'Medium', 'Consulting'],
        ['Cisco', 2200000, 2400000, -200000, 'Medium', 'Networking'],
        ['ServiceNow', 1800000, 1900000, -100000, 'Low', 'ITSM'],
        ['Deloitte', 3100000, 3000000, 100000, 'Low', 'Consulting'],
        ['IBM', 2600000, 2500000, 100000, 'Medium', 'Infrastructure'],
      ];

      for (const row of vendorData) {
        insertVendor.run(...row);
      }

      // ---- Suppliers (8+ suppliers) ----
      const insertSupplier = db.prepare(`
        INSERT INTO suppliers (name, spend, procurement_category, contract_status, savings_delivered)
        VALUES (?, ?, ?, ?, ?)
      `);

      const supplierData = [
        ['TechCorp Solutions', 4200000, 'Hardware', 'Active', 320000],
        ['CloudFirst Inc', 3800000, 'Cloud Services', 'Active', 450000],
        ['SecureNet Ltd', 2100000, 'Security', 'Active', 180000],
        ['DataWorks Global', 1900000, 'Data Services', 'Under Review', 95000],
        ['NetConnect Systems', 1500000, 'Networking', 'Active', 120000],
        ['AppDev Partners', 2800000, 'Software Development', 'Active', 210000],
        ['InfraManage Co', 1700000, 'Managed Services', 'Expiring', 140000],
        ['PrintLogic Services', 600000, 'Print & Imaging', 'Active', 75000],
        ['TalentBridge IT', 3400000, 'Staff Augmentation', 'Active', 280000],
        ['GreenIT Solutions', 900000, 'Sustainability', 'Active', 60000],
      ];

      for (const row of supplierData) {
        insertSupplier.run(...row);
      }

      // ---- Supplier Trends (monthly data for each supplier) ----
      const insertSupplierTrend = db.prepare(`
        INSERT INTO supplier_trends (supplier_id, month, amount)
        VALUES (?, ?, ?)
      `);

      const months = [
        '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
        '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
      ];

      const supplierBaseAmounts = [350000, 316667, 175000, 158333, 125000, 233333, 141667, 50000, 283333, 75000];

      for (let supplierId = 1; supplierId <= supplierData.length; supplierId++) {
        const baseAmount = supplierBaseAmounts[supplierId - 1];
        for (const month of months) {
          const variance = (Math.random() - 0.5) * baseAmount * 0.2;
          const amount = Math.round((baseAmount + variance) * 100) / 100;
          insertSupplierTrend.run(supplierId, month, amount);
        }
      }

      // ---- Strategic Goals (5 goals) ----
      const insertGoal = db.prepare(`
        INSERT INTO strategic_goals (pillar, goal, target_milestone, progress_pct, benefits_realized)
        VALUES (?, ?, ?, ?, ?)
      `);

      const goalData = [
        ['Digital Transformation', 'Migrate 80% of workloads to cloud', 'Q4 2025', 62.0, 'Reduced infrastructure costs by 18%'],
        ['Cybersecurity', 'Achieve ISO 27001 certification', 'Q2 2025', 78.0, 'Improved security posture score from 72 to 88'],
        ['Data & Analytics', 'Implement enterprise data platform', 'Q3 2025', 45.0, 'Enabled self-service analytics for 3 business units'],
        ['Operational Excellence', 'Reduce incident resolution time by 50%', 'Q1 2025', 85.0, 'Resolution time reduced from 4.6h to 2.3h'],
        ['Workforce Enablement', 'Deploy modern workplace for all employees', 'Q2 2025', 70.0, 'Employee satisfaction improved by 12%'],
      ];

      for (const row of goalData) {
        insertGoal.run(...row);
      }

      // ---- Transformation Programs (3 programs) ----
      const insertProgram = db.prepare(`
        INSERT INTO transformation_programs (name, budget, actual_spend, milestone_progress, benefits_realized, key_risks, rag_status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const programData = [
        [
          'Cloud Migration Program',
          15000000, 9200000, 62.0,
          'Infrastructure cost reduction of $2.7M annually',
          'Vendor lock-in risk; Legacy application compatibility; Skills gap in cloud-native development',
          'Amber',
        ],
        [
          'ERP Modernization',
          22000000, 8800000, 40.0,
          'Streamlined procurement process saving 15% cycle time',
          'Data migration complexity; Change management resistance; Integration with legacy systems',
          'Red',
        ],
        [
          'Digital Workplace Transformation',
          8000000, 5600000, 70.0,
          'Employee productivity improved by 20%; Collaboration tool adoption at 92%',
          'User adoption challenges; Security concerns with BYOD; Network bandwidth constraints',
          'Green',
        ],
      ];

      for (const row of programData) {
        insertProgram.run(...row);
      }

      // ---- Transformation Budget Tracking ----
      const insertTransBudget = db.prepare(`
        INSERT INTO transformation_budget (program_id, approved_budget, actual_spend, forecast_to_complete, variance, benefit_realization)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const transBudgetData = [
        [1, 15000000, 9200000, 14500000, 500000, 65.0],
        [2, 22000000, 8800000, 23500000, -1500000, 30.0],
        [3, 8000000, 5600000, 7800000, 200000, 80.0],
      ];

      for (const row of transBudgetData) {
        insertTransBudget.run(...row);
      }

      // ---- Manpower Costs ----
      const insertManpower = db.prepare(`
        INSERT INTO manpower_costs (workforce_type, location, cost, headcount)
        VALUES (?, ?, ?, ?)
      `);

      const manpowerData = [
        ['Full-Time Employees', 'Onshore', 18500000, 185],
        ['Full-Time Employees', 'Offshore', 4200000, 120],
        ['Full-Time Employees', 'Nearshore', 3800000, 55],
        ['Contractors', 'Onshore', 8200000, 62],
        ['Contractors', 'Offshore', 2800000, 85],
        ['Contractors', 'Nearshore', 1500000, 28],
        ['Managed Services', 'Onshore', 5500000, 40],
        ['Managed Services', 'Offshore', 3200000, 95],
        ['Consultants', 'Onshore', 4100000, 22],
        ['Consultants', 'Offshore', 1200000, 18],
      ];

      for (const row of manpowerData) {
        insertManpower.run(...row);
      }
    })();

    console.log('Database seeded successfully.');
  } catch (err) {
    console.error('Failed to seed database:', err.message);
    throw err;
  }
};

if (require.main === module) {
  seedDatabase();
  const { close } = require('./database');
  close();
}

module.exports = { seedDatabase };