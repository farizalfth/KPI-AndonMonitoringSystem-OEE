import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { createApp } from '../src/app';
import { setDatabasePool } from '../src/config/db';
import { adminToken, operatorToken, supervisorToken } from './helpers/tokens';
import { bootstrapTestDatabase, type TestDatabase } from './helpers/test-database';

describe('role-aware home dashboard', () => {
  let database: TestDatabase;
  const app = createApp();
  const query = '?dateFrom=2026-01-01&dateTo=2026-01-31';

  beforeAll(async () => {
    database = await bootstrapTestDatabase();
  }, 120_000);

  afterAll(async () => {
    setDatabasePool(null);
    await database?.close();
  });

  it('returns admin-only counts for an administrator', async () => {
    const response = await request(app)
      .get(`/api/dashboard/home${query}`)
      .set('Authorization', `Bearer ${adminToken()}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.role).toBe('ADMIN');
    expect(response.body.data.users).toEqual({ total: 4, active: 4 });
    expect(response.body.data.roles).toBe(3);
    expect(response.body.data.recentUsers).toHaveLength(4);
    expect(response.body.data.workOrders.total).toBe(2);
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('returns supervisor work-order and quality data without admin fields', async () => {
    const response = await request(app)
      .get(`/api/dashboard/home${query}`)
      .set('Authorization', `Bearer ${supervisorToken()}`)
      .expect(200);

    expect(response.body.data.role).toBe('SUPERVISOR');
    expect(response.body.data.production).toBeDefined();
    expect(response.body.data.workOrders).toBeDefined();
    expect(response.body.data.topDowntime).toEqual([]);
    expect(response.body.data.users).toBeUndefined();
    expect(response.body.data.recentUsers).toBeUndefined();
  });

  it('returns operator live signals without analytics-only fields', async () => {
    const response = await request(app)
      .get(`/api/dashboard/home${query}`)
      .set('Authorization', `Bearer ${operatorToken()}`)
      .expect(200);

    expect(response.body.data.role).toBe('OPERATOR');
    expect(response.body.data.machines.total).toBe(3);
    expect(response.body.data.machinePerformance).toHaveLength(3);
    expect(response.body.data.recentEvents).toEqual([]);
    expect(response.body.data.openDowntime).toBe(0);
    expect(response.body.data.topDowntime).toBeUndefined();
    expect(response.body.data.users).toBeUndefined();
  });

  it('rejects anonymous requests', async () => {
    await request(app).get(`/api/dashboard/home${query}`).expect(401);
  });
});
