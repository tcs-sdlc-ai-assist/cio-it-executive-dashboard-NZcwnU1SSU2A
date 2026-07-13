const request = require('supertest');
const app = require('../src/app');
const { db } = require('../src/db/database');
const { initializeSchema } = require('../src/db/schema');

beforeAll(() => {
  initializeSchema();

  const insertVendor = db.prepare(`
    INSERT INTO vendors (name, annual_spend, contract_value, spend_variance, dependency_risk, category)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    db.exec('DELETE FROM vendors');

    insertVendor.run('Microsoft', 8500000, 9000000, -500000, 'High', 'Software');
    insertVendor.run('SAP', 6200000, 6500000, -300000, 'High', 'ERP');
    insertVendor.run('Oracle', 4100000, 4000000, 100000, 'Medium', 'Database');
    insertVendor.run('Salesforce', 3200000, 3000000, 200000, 'Medium', 'CRM');
    insertVendor.run('AWS', 2800000, 3200000, -400000, 'High', 'Cloud');
    insertVendor.run('Accenture', 5500000, 5800000, -300000, 'Medium', 'Consulting');
    insertVendor.run('Cisco', 2200000, 2400000, -200000, 'Medium', 'Networking');
    insertVendor.run('ServiceNow', 1800000, 1900000, -100000, 'Low', 'ITSM');
    insertVendor.run('Deloitte', 3100000, 3000000, 100000, 'Low', 'Consulting');
    insertVendor.run('IBM', 2600000, 2500000, 100000, 'Medium', 'Infrastructure');
    insertVendor.run('Google', 1500000, 1600000, -100000, 'Low', 'Cloud');
  })();
});

afterAll(() => {
  db.exec('DELETE FROM vendors');
});

describe('GET /api/vendors', () => {
  it('should return 200 with vendor data', async () => {
    const res = await request(app).get('/api/vendors');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return vendors as an array', async () => {
    const res = await request(app).get('/api/vendors');

    expect(Array.isArray(res.body.data.vendors)).toBe(true);
    expect(res.body.data.vendors.length).toBeGreaterThan(0);
  });

  it('should return each vendor with all required fields', async () => {
    const res = await request(app).get('/api/vendors');

    const vendors = res.body.data.vendors;

    for (const vendor of vendors) {
      expect(vendor).toHaveProperty('id');
      expect(vendor).toHaveProperty('name');
      expect(vendor).toHaveProperty('annual_spend');
      expect(vendor).toHaveProperty('contract_value');
      expect(vendor).toHaveProperty('spend_variance');
      expect(vendor).toHaveProperty('spend_variance_pct');
      expect(vendor).toHaveProperty('utilization_pct');
      expect(vendor).toHaveProperty('spend_share_pct');
      expect(vendor).toHaveProperty('dependency_risk');
      expect(vendor).toHaveProperty('category');
      expect(vendor).toHaveProperty('over_contract');
      expect(typeof vendor.id).toBe('number');
      expect(typeof vendor.name).toBe('string');
      expect(typeof vendor.annual_spend).toBe('number');
      expect(typeof vendor.contract_value).toBe('number');
      expect(typeof vendor.spend_variance).toBe('number');
      expect(typeof vendor.dependency_risk).toBe('string');
      expect(typeof vendor.category).toBe('string');
      expect(typeof vendor.over_contract).toBe('boolean');
    }
  });

  it('should return summary fields in the response', async () => {
    const res = await request(app).get('/api/vendors');

    const data = res.body.data;

    expect(data).toHaveProperty('totalSpend');
    expect(data).toHaveProperty('totalContractValue');
    expect(data).toHaveProperty('totalVariance');
    expect(data).toHaveProperty('totalSpendVariancePct');
    expect(data).toHaveProperty('totalUtilizationPct');
    expect(data).toHaveProperty('vendorCount');
    expect(data).toHaveProperty('overContractCount');
    expect(data).toHaveProperty('underContractCount');
    expect(data).toHaveProperty('riskSummary');
    expect(data).toHaveProperty('byCategory');
    expect(typeof data.totalSpend).toBe('number');
    expect(typeof data.totalContractValue).toBe('number');
    expect(typeof data.vendorCount).toBe('number');
  });

  it('should sort vendors by annual_spend DESC by default', async () => {
    const res = await request(app).get('/api/vendors');

    const vendors = res.body.data.vendors;

    for (let i = 1; i < vendors.length; i++) {
      expect(vendors[i - 1].annual_spend).toBeGreaterThanOrEqual(vendors[i].annual_spend);
    }
  });

  it('should support sortBy query param with name ASC', async () => {
    const res = await request(app).get('/api/vendors?sortBy=name&order=ASC');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    for (let i = 1; i < vendors.length; i++) {
      expect(vendors[i - 1].name.localeCompare(vendors[i].name)).toBeLessThanOrEqual(0);
    }
  });

  it('should support sortBy query param with annual_spend ASC', async () => {
    const res = await request(app).get('/api/vendors?sortBy=annual_spend&order=ASC');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    for (let i = 1; i < vendors.length; i++) {
      expect(vendors[i - 1].annual_spend).toBeLessThanOrEqual(vendors[i].annual_spend);
    }
  });

  it('should support filter query param to filter by name', async () => {
    const res = await request(app).get('/api/vendors?filter=Microsoft');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    expect(vendors.length).toBeGreaterThanOrEqual(1);

    for (const vendor of vendors) {
      expect(vendor.name.toLowerCase()).toContain('microsoft');
    }
  });

  it('should support category query param to filter by category', async () => {
    const res = await request(app).get('/api/vendors?category=Consulting');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    expect(vendors.length).toBe(2);

    for (const vendor of vendors) {
      expect(vendor.category).toBe('Consulting');
    }
  });

  it('should support limit query param', async () => {
    const res = await request(app).get('/api/vendors?limit=3');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    expect(vendors.length).toBe(3);
  });

  it('should return all vendors when no limit is specified', async () => {
    const res = await request(app).get('/api/vendors');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    expect(vendors.length).toBe(11);
  });

  it('should return correct riskSummary counts', async () => {
    const res = await request(app).get('/api/vendors');

    const riskSummary = res.body.data.riskSummary;

    expect(riskSummary).toHaveProperty('High');
    expect(riskSummary).toHaveProperty('Medium');
    expect(riskSummary).toHaveProperty('Low');
    expect(typeof riskSummary.High).toBe('number');
    expect(typeof riskSummary.Medium).toBe('number');
    expect(typeof riskSummary.Low).toBe('number');
    expect(riskSummary.High + riskSummary.Medium + riskSummary.Low).toBe(res.body.data.vendorCount);
  });

  it('should return byCategory as an array with category details', async () => {
    const res = await request(app).get('/api/vendors');

    const byCategory = res.body.data.byCategory;

    expect(Array.isArray(byCategory)).toBe(true);
    expect(byCategory.length).toBeGreaterThan(0);

    for (const cat of byCategory) {
      expect(cat).toHaveProperty('category');
      expect(cat).toHaveProperty('total_spend');
      expect(cat).toHaveProperty('total_contract_value');
      expect(cat).toHaveProperty('vendor_count');
      expect(typeof cat.category).toBe('string');
      expect(typeof cat.total_spend).toBe('number');
      expect(typeof cat.total_contract_value).toBe('number');
      expect(typeof cat.vendor_count).toBe('number');
    }
  });

  it('should correctly flag over_contract vendors', async () => {
    const res = await request(app).get('/api/vendors');

    const vendors = res.body.data.vendors;

    for (const vendor of vendors) {
      if (vendor.annual_spend > vendor.contract_value) {
        expect(vendor.over_contract).toBe(true);
      } else {
        expect(vendor.over_contract).toBe(false);
      }
    }
  });

  it('should return overContractCount and underContractCount that sum to vendorCount', async () => {
    const res = await request(app).get('/api/vendors');

    const data = res.body.data;

    expect(data.overContractCount + data.underContractCount).toBe(data.vendorCount);
  });

  it('should compute spend_variance_pct correctly for each vendor', async () => {
    const res = await request(app).get('/api/vendors');

    const vendors = res.body.data.vendors;

    for (const vendor of vendors) {
      const expectedVariancePct = vendor.contract_value === 0
        ? 0
        : Math.round(((vendor.contract_value - vendor.annual_spend) / vendor.contract_value) * 10000) / 100;

      expect(vendor.spend_variance_pct).toBe(expectedVariancePct);
    }
  });

  it('should compute utilization_pct correctly for each vendor', async () => {
    const res = await request(app).get('/api/vendors');

    const vendors = res.body.data.vendors;

    for (const vendor of vendors) {
      const expectedUtilization = vendor.contract_value === 0
        ? 0
        : Math.round((vendor.annual_spend / vendor.contract_value) * 10000) / 100;

      expect(vendor.utilization_pct).toBe(expectedUtilization);
    }
  });

  it('should support combined filter and category query params', async () => {
    const res = await request(app).get('/api/vendors?filter=Accenture&category=Consulting');

    expect(res.status).toBe(200);

    const vendors = res.body.data.vendors;

    expect(vendors.length).toBe(1);
    expect(vendors[0].name).toBe('Accenture');
    expect(vendors[0].category).toBe('Consulting');
  });

  it('should return empty vendors array when filter matches nothing', async () => {
    const res = await request(app).get('/api/vendors?filter=NonExistentVendor');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.vendors.length).toBe(0);
    expect(res.body.data.vendorCount).toBe(0);
  });
});

describe('GET /api/vendors - error cases', () => {
  it('should return 404 for non-existent vendor sub-route', async () => {
    const res = await request(app).get('/api/vendors/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should ignore invalid sortBy param and use default', async () => {
    const res = await request(app).get('/api/vendors?sortBy=invalid_column');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const vendors = res.body.data.vendors;

    for (let i = 1; i < vendors.length; i++) {
      expect(vendors[i - 1].annual_spend).toBeGreaterThanOrEqual(vendors[i].annual_spend);
    }
  });

  it('should ignore invalid order param and use default DESC', async () => {
    const res = await request(app).get('/api/vendors?order=INVALID');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const vendors = res.body.data.vendors;

    for (let i = 1; i < vendors.length; i++) {
      expect(vendors[i - 1].annual_spend).toBeGreaterThanOrEqual(vendors[i].annual_spend);
    }
  });

  it('should ignore invalid limit param and return all vendors', async () => {
    const res = await request(app).get('/api/vendors?limit=abc');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.vendors.length).toBe(11);
  });
});