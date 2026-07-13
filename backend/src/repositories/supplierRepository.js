const { db } = require('../db/database');

const getAllSuppliersStmt = db.prepare('SELECT * FROM suppliers');
const getSuppliersByCategoryStmt = db.prepare('SELECT * FROM suppliers WHERE procurement_category = ?');
const getAllSupplierTrendsStmt = db.prepare(`
  SELECT st.id, st.supplier_id, st.month, st.amount, s.name as supplier_name
  FROM supplier_trends st
  JOIN suppliers s ON s.id = st.supplier_id
  ORDER BY st.supplier_id, st.month
`);

const getAllSuppliers = (category = null) => {
  try {
    let rows;

    if (category) {
      rows = getSuppliersByCategoryStmt.all(category);
    } else {
      rows = getAllSuppliersStmt.all();
    }

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      spend: row.spend,
      procurement_category: row.procurement_category,
      contract_status: row.contract_status,
      savings_delivered: row.savings_delivered,
    }));
  } catch (err) {
    console.error('Error fetching all suppliers:', err.message);
    throw err;
  }
};

const getSupplierTrends = () => {
  try {
    const rows = getAllSupplierTrendsStmt.all();

    const trendsBySupplier = {};

    for (const row of rows) {
      if (!trendsBySupplier[row.supplier_id]) {
        trendsBySupplier[row.supplier_id] = {
          supplier_id: row.supplier_id,
          supplier_name: row.supplier_name,
          trends: [],
        };
      }
      trendsBySupplier[row.supplier_id].trends.push({
        id: row.id,
        month: row.month,
        amount: row.amount,
      });
    }

    return Object.values(trendsBySupplier);
  } catch (err) {
    console.error('Error fetching supplier trends:', err.message);
    throw err;
  }
};

const getSavingsSummary = () => {
  try {
    const rows = getAllSuppliersStmt.all();

    const totalSavings = rows.reduce((sum, row) => sum + row.savings_delivered, 0);
    const totalSpend = rows.reduce((sum, row) => sum + row.spend, 0);

    const savingsByCategory = {};

    for (const row of rows) {
      const cat = row.procurement_category;
      if (!savingsByCategory[cat]) {
        savingsByCategory[cat] = {
          procurement_category: cat,
          total_spend: 0,
          total_savings: 0,
          supplier_count: 0,
        };
      }
      savingsByCategory[cat].total_spend += row.spend;
      savingsByCategory[cat].total_savings += row.savings_delivered;
      savingsByCategory[cat].supplier_count += 1;
    }

    return {
      totalSavings,
      totalSpend,
      savingsPercentage: totalSpend > 0 ? Math.round((totalSavings / totalSpend) * 10000) / 100 : 0,
      byCategory: Object.values(savingsByCategory),
      suppliers: rows.map((row) => ({
        id: row.id,
        name: row.name,
        spend: row.spend,
        procurement_category: row.procurement_category,
        savings_delivered: row.savings_delivered,
      })),
    };
  } catch (err) {
    console.error('Error fetching savings summary:', err.message);
    throw err;
  }
};

module.exports = { getAllSuppliers, getSupplierTrends, getSavingsSummary };