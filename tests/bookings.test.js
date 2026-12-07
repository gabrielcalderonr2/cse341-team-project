import { describe, expect, test } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import app from '../app.js';
import Role from '../src/models/schemas/roles.js';
import User from '../src/models/schemas/users.js';

async function createAuthenticatedAgent(roleName) {
  const role = await Role.findOne({ name: roleName });

  const user = await User.create({
    displayName: `Test ${roleName}`,
    username: `test-${roleName}`,
    email: `test-${roleName}@example.com`,
    password: await bcrypt.hash('test-password-123', 4),
    role: role._id
  });

  const agent = request.agent(app);
  const loginResponse = await agent
    .post('/auth/login')
    .type('form')
    .send({
      identifier: user.username,
      password: 'test-password-123'
    });

  expect(loginResponse.status).toBe(302);
  return agent;
}

describe('GET /api/bookings access control', () => {
  test('rejects requests from unauthenticated visitors', async () => {
    const response = await request(app).get('/api/bookings');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: 'Authentication required.'
    });
  });

  test('rejects requests from authenticated users without the admin role', async () => {
    const agent = await createAuthenticatedAgent('user');
    const response = await agent.get('/api/bookings');

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: 'You do not have permission to access this resource.'
    });
  });

  test('allows administrators to retrieve bookings', async () => {
    const agent = await createAuthenticatedAgent('admin');
    const response = await agent.get('/api/bookings');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toBeInstanceOf(Array);
  });
});
