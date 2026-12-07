import { describe, expect, test } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /auth/register', () => {
  test('returns the registration page', async () => {
    const response = await request(app).get('/auth/register');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
  });
});

describe('POST /auth/register', () => {
  test('rejects a registration with missing required fields', async () => {
    const response = await request(app)
      .post('/auth/register')
      .type('form')
      .send({});

    expect(response.status).toBe(400);
    expect(response.text).toContain('All fields are required.');
  });

  test('rejects a password shorter than eight characters', async () => {
    const response = await request(app)
      .post('/auth/register')
      .type('form')
      .send({
        displayName: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'short',
        confirmPassword: 'short'
      });

    expect(response.status).toBe(400);
    expect(response.text).toContain(
      'Password must contain at least 8 characters.'
    );
  });

  test('rejects passwords that do not match', async () => {
    const response = await request(app)
      .post('/auth/register')
      .type('form')
      .send({
        displayName: 'Test User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'validpass123',
        confirmPassword: 'different123'
      });

    expect(response.status).toBe(400);
    expect(response.text).toContain('Passwords do not match.');
  });
});

describe('GET /auth/login', () => {
  test('returns the login page', async () => {
    const response = await request(app).get('/auth/login');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
  });
});

describe('POST /auth/login', () => {
  test('rejects a login request with missing credentials', async () => {
    const response = await request(app)
      .post('/auth/login')
      .type('form')
      .send({});

    expect(response.status).toBe(400);
    expect(response.text).toContain(
      'Username/email and password are required.'
    );
  });
});
