const request = require('supertest');
const app = require('../src/app');

describe('GET /api/health', () => {
  it('should return 200 with status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toBeDefined();
    expect(res.body.data.status).toBe('ok');
  });

  it('should include timestamp field as a valid ISO string', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('timestamp');
    expect(typeof res.body.data.timestamp).toBe('string');

    const parsed = new Date(res.body.data.timestamp);
    expect(parsed.toISOString()).toBe(res.body.data.timestamp);
  });

  it('should include uptime field as a positive number', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('uptime');
    expect(typeof res.body.data.uptime).toBe('number');
    expect(res.body.data.uptime).toBeGreaterThan(0);
  });

  it('should return all required fields in data object', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const data = res.body.data;

    expect(data).toHaveProperty('status');
    expect(data).toHaveProperty('timestamp');
    expect(data).toHaveProperty('uptime');
  });

  it('should return 404 for non-existent health sub-route', async () => {
    const res = await request(app).get('/api/health/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});