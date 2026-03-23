/**
 * Health check smoke tests — verifies the API is reachable and returns
 * correct status codes without requiring a live database.
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../server.js';

describe('GET /health', () => {
  it('returns 200 and healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });
});

describe('GET /api (root)', () => {
  it('returns 200 with API metadata', async () => {
    const res = await request(app).get('/api');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.version).toBeDefined();
  });
});

describe('Unknown route', () => {
  it('returns 404 for unregistered paths', async () => {
    const res = await request(app).get('/api/does-not-exist-xyz');
    expect(res.status).toBe(404);
  });
});
