import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/stations', () => {
  test('returns a successful JSON array of stations', async () => {
    const response = await request(app).get('/api/stations');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('includes known seeded stations with their expected fields', async () => {
    const response = await request(app).get('/api/stations');

    const nagoya = response.body.find((station) => station.id === 'nagoya');

    expect(nagoya).toBeDefined();
    expect(nagoya).toMatchObject({
      id: 'nagoya',
      name: 'Nagoya Station',
      prefecture: 'Aichi',
      region: 'central'
    });
    expect(nagoya.facilities).toContain('restaurant');
    expect(typeof nagoya.description).toBe('string');
  });
});

describe('GET /api/stations/:id', () => {
  test('returns the expected station for a known ID', async () => {
    const response = await request(app).get('/api/stations/nagoya');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: 'nagoya',
      name: 'Nagoya Station',
      prefecture: 'Aichi',
      region: 'central'
    });
    expect(response.body.facilities).toContain('restaurant');
  });

  test('returns 404 for an unknown station ID', async () => {
    const response = await request(app).get('/api/stations/unknown-station');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Station not found' });
  });
});
