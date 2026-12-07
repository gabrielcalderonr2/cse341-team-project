import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/trips', () => {
  test('returns a successful JSON response with a list of trips', async () => {
    const response = await request(app).get('/api/trips');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toBeInstanceOf(Array);
  });

  test('returns the trips from the starter data', async () => {
    const response = await request(app).get('/api/trips');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'alpine-panorama',
          name: 'Alpine Panorama Express',
          region: 'central',
          bestSeason: 'autumn'
        }),
        expect.objectContaining({
          id: 'coastal-breeze',
          name: 'Coastal Breeze Line',
          region: 'northern',
          bestSeason: 'summer'
        })
      ])
    );
  });
});

describe('GET /api/trips/:id', () => {
  test('returns a trip when the ID exists', async () => {
    const response = await request(app).get('/api/trips/alpine-panorama');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toEqual(
      expect.objectContaining({
        id: 'alpine-panorama',
        name: 'Alpine Panorama Express',
        description: expect.any(String),
        region: 'central',
        startStation: 'nagoya',
        endStation: 'toyama',
        distance: 180,
        bestSeason: 'autumn',
        operatingMonths: expect.arrayContaining([4, 5, 10, 11])
      })
    );
  });

  test('returns 404 when the trip ID does not exist', async () => {
    const response = await request(app).get('/api/trips/unknown-trip');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: 'Trip not found'
    });
  });
});
