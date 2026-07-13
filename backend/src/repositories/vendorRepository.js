const { db } = require('../db/database');

const getAllVendorsStmt = db.prepare('SELECT * FROM vendors');

const getTopVendors = (limit = 10) => {
  try {
    const stmt = db.prepare('SELECT * FROM vendors ORDER BY annual_spend DESC LIMIT ?');
    const rows = stmt.all(limit);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      annual_spend: row.annual_spend,
      contract_value: row.contract_value,
      spend_variance: row.spend_variance,
      dependency_risk: row.dependency_risk,
      category: row.category,
    }));
  } catch (err) {
    console.error('Error fetching top vendors:', err.message);
    throw err;
  }
};

const getAllVendors = (sortBy = 'annual_spend', order = 'DESC', filter = null) => {
  try {
    const allowedSortColumns = ['name', 'annual_spend', 'contract_value', 'spend_variance', 'dependency_risk', 'category'];
    const allowedOrders = ['ASC', 'DESC'];

    const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'annual_spend';
    const safeOrder = allowedOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    let query = 'SELECT * FROM vendors';
    const params = [];

    if (filter) {
      if (filter.name) {
        query += ' WHERE name LIKE ?';
        params.push(`%${filter.name}%`);
      } else if (filter.category) {
        query += ' WHERE category = ?';
        params.push(filter.category);
      }

      if (filter.name && filter.category) {
        query = 'SELECT * FROM vendors WHERE name LIKE ? AND category = ?';
        params.length = 0;
        params.push(`%${filter.name}%`);
        params.push(filter.category);
      }
    }

    query += ` ORDER BY ${safeSortBy} ${safeOrder}`;

    const stmt = db.prepare(query);
    const rows = stmt.all(...params);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      annual_spend: row.annual_spend,
      contract_value: row.contract_value,
      spend_variance: row.spend_variance,
      dependency_risk: row.dependency_risk,
      category: row.category,
    }));
  } catch (err) {
    console.error('Error fetching all vendors:', err.message);
    throw err;
  }
};

module.exports = { getTopVendors, getAllVendors };