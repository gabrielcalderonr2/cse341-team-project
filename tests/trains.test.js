import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { getDb } from '../src/db/connect.js';

describe('GET /api/trains', () => {
  test('returns a successful JSON response', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toHaveProperty('trains');
    expect(response.body.trains).toBeInstanceOf(Array);
  });

  test('returns the trains from the starter data', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.trains).toHaveLength(4);
    expect(response.body.trains).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'series-e353',
          name: 'Series E353 Limited Express',
          powerSource: 'Electric'
        })
      ])
    );
  });

  test('returns a train added to the test database', async () => {
    await getDb().collection('trains').insertOne({
      id: 'test-express',
      name: 'Test Express',
      operator: 'Test Railway'
    });

    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.trains).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'test-express',
          name: 'Test Express'
        })
      ])
    );
  });

  test('returns pagination metadata', async () => {
    const response = await request(app).get('/api/trains');

    expect(response.status).toBe(200);
    expect(response.body.pagination).toHaveProperty('totalItems');
    expect(response.body.pagination).toHaveProperty('currentPage', 1);
    expect(response.body.pagination).toHaveProperty('itemsPerPage', 10);
    expect(response.body.pagination).toHaveProperty('totalPages');
  });

  test('accepts a custom limit', async () => {
    const response = await request(app).get('/api/trains?page=1&limit=2');

    expect(response.status).toBe(200);
    expect(response.body.trains).toHaveLength(2);
    expect(response.body.pagination.itemsPerPage).toBe(2);
  });

  test('rejects invalid pagination parameters', async () => {
    const response = await request(app).get('/api/trains?page=0&limit=10');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  test('rejects a limit greater than 100', async () => {
    const response = await request(app).get('/api/trains?limit=101');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });
});

  test('returns trains across multiple pages', async () => {
    const testTrains = Array.from({ length: 11 }, (_, index) => ({
      id: `pagination-test-${index + 1}`,
      name: `Pagination Test Train ${index + 1}`,
      operator: 'Test Railway'
    }));

    const testIds = testTrains.map((train) => train.id);

    try {
      await getDb().collection('trains').insertMany(testTrains);

      const firstPage = await request(app).get('/api/trains?page=1&limit=10');
      const secondPage = await request(app).get('/api/trains?page=2&limit=10');

      expect(firstPage.status).toBe(200);
      expect(firstPage.body.trains).toHaveLength(10);
      expect(firstPage.body.pagination.currentPage).toBe(1);
      expect(firstPage.body.pagination.totalPages).toBeGreaterThanOrEqual(2);

      expect(secondPage.status).toBe(200);
      expect(secondPage.body.trains.length).toBeGreaterThan(0);
      expect(secondPage.body.trains.length).toBeLessThanOrEqual(10);
      expect(secondPage.body.pagination.currentPage).toBe(2);
    } finally {
      await getDb().collection('trains').deleteMany({
        id: { $in: testIds }
      });
    }
  });
