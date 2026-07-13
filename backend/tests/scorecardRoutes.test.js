const request = require('supertest');
const app = require('../src/app');
const { db } = require('../src/db/database');
const { initializeSchema } = require('../src/db/schema');

beforeAll(() => {
  initializeSchema();

  const insertScorecard = db.prepare(`
    INSERT INTO scorecard_metrics (metric_name, value, target, rag_status, trend, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    db.exec('DELETE FROM scorecard_metrics');

    insertScorecard.run('System Uptime', 99.7, 99.9, 'Amber', 'stable', 'Overall system availability');
    insertScorecard.run('Incident Resolution Time', 2.3, 4.0, 'Green', 'improving', 'Average time to resolve incidents');
    insertScorecard.run('Project Delivery On-Time', 72.0, 85.0, 'Red', 'declining', 'Percentage of projects on time');
  })();
});

afterAll(() => {
  db.exec('DELETE FROM scorecard_metrics');
});

describe('GET /api/scorecard', () => {
  it('should return 200 with scorecard data', async () => {
    const res = await request(app).get('/api/scorecard');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
  });

  it('should return metrics as an array', async () => {
    const res = await request(app).get('/api/scorecard');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.metrics)).toBe(true);
    expect(res.body.data.metrics.length).toBe(3);
  });

  it('should return metrics with all required fields', async () => {
    const res = await request(app).get('/api/scorecard');

    const metrics = res.body.data.metrics;

    for (const metric of metrics) {
      expect(metric).toHaveProperty('id');
      expect(metric).toHaveProperty('metric_name');
      expect(metric).toHaveProperty('value');
      expect(metric).toHaveProperty('target');
      expect(metric).toHaveProperty('rag_status');
      expect(metric).toHaveProperty('trend');
      expect(metric).toHaveProperty('description');
      expect(metric).toHaveProperty('variance');
      expect(metric).toHaveProperty('variance_pct');
      expect(metric).toHaveProperty('on_target');
    }
  });

  it('should return valid RAG status enum values for each metric', async () => {
    const res = await request(app).get('/api/scorecard');

    const validRagStatuses = ['Green', 'Amber', 'Red'];
    const metrics = res.body.data.metrics;

    for (const metric of metrics) {
      expect(validRagStatuses).toContain(metric.rag_status);
      expect(validRagStatuses).toContain(metric.computed_rag_status);
    }
  });

  it('should return valid trend values for each metric', async () => {
    const res = await request(app).get('/api/scorecard');

    const validTrends = ['improving', 'stable', 'declining'];
    const metrics = res.body.data.metrics;

    for (const metric of metrics) {
      expect(validTrends).toContain(metric.trend);
    }
  });

  it('should return summary counts in the response', async () => {
    const res = await request(app).get('/api/scorecard');

    const data = res.body.data;

    expect(data).toHaveProperty('totalMetrics');
    expect(data).toHaveProperty('onTargetCount');
    expect(data).toHaveProperty('offTargetCount');
    expect(data).toHaveProperty('ragSummary');
    expect(data).toHaveProperty('trendSummary');
    expect(data.totalMetrics).toBe(3);
    expect(data.onTargetCount + data.offTargetCount).toBe(data.totalMetrics);
  });

  it('should return correct ragSummary counts', async () => {
    const res = await request(app).get('/api/scorecard');

    const ragSummary = res.body.data.ragSummary;

    expect(ragSummary).toHaveProperty('Green');
    expect(ragSummary).toHaveProperty('Amber');
    expect(ragSummary).toHaveProperty('Red');
    expect(ragSummary.Green + ragSummary.Amber + ragSummary.Red).toBe(3);
  });

  it('should return correct trendSummary counts', async () => {
    const res = await request(app).get('/api/scorecard');

    const trendSummary = res.body.data.trendSummary;

    expect(trendSummary).toHaveProperty('improving');
    expect(trendSummary).toHaveProperty('stable');
    expect(trendSummary).toHaveProperty('declining');
    expect(trendSummary.improving + trendSummary.stable + trendSummary.declining).toBe(3);
  });

  it('should compute on_target correctly based on value vs target', async () => {
    const res = await request(app).get('/api/scorecard');

    const metrics = res.body.data.metrics;

    for (const metric of metrics) {
      if (metric.value >= metric.target) {
        expect(metric.on_target).toBe(true);
      } else {
        expect(metric.on_target).toBe(false);
      }
    }
  });

  it('should return numeric values for value, target, variance, and variance_pct', async () => {
    const res = await request(app).get('/api/scorecard');

    const metrics = res.body.data.metrics;

    for (const metric of metrics) {
      expect(typeof metric.value).toBe('number');
      expect(typeof metric.target).toBe('number');
      expect(typeof metric.variance).toBe('number');
      expect(typeof metric.variance_pct).toBe('number');
    }
  });
});

describe('GET /api/scorecard - error cases', () => {
  it('should return 404 for non-existent scorecard sub-route', async () => {
    const res = await request(app).get('/api/scorecard/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});