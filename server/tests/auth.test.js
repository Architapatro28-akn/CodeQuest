import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import request from 'supertest';

// Ensure test env is set before importing app/env
process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { pool } = await import('../src/config/db.js');

const suffix = Date.now();
const testUser = {
  username: `test_${suffix}`,
  fullName: 'Test Learner',
  email: `test_${suffix}@codequest.dev`,
  password: 'StrongPassword@123',
};

let issuedToken = '';
let createdUserId = null;

after(async () => {
  if (createdUserId) {
    await pool.query('DELETE FROM users WHERE id = ?', [createdUserId]);
  }
  await pool.end();
});

describe('CodeQuest Phase 2 — Health & Auth API', () => {
  it('GET /api/health returns 200 and connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('GET /api/nonexistent returns 404 JSON', async () => {
    const res = await request(app).get('/api/nonexistent');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/register rejects invalid payload with 400 details', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'x',
      fullName: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.details));
    assert.ok(res.body.details.length >= 3);
  });

  it('POST /api/auth/register creates a student safely and never leaks password_hash', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...testUser, role: 'admin' }); // Attempted privilege escalation must be ignored

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.email, testUser.email);
    assert.equal(res.body.data.user.role, 'student');
    assert.equal(res.body.data.user.password_hash, undefined);
    assert.equal(res.body.data.user.passwordHash, undefined);
    assert.equal(res.body.data.user.level, 1);

    issuedToken = res.body.data.token;
    createdUserId = res.body.data.user.id;
  });

  it('POST /api/auth/register rejects duplicate email with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      ...testUser,
      username: `other_${suffix}`,
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/register rejects duplicate username with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      ...testUser,
      email: `other_${suffix}@codequest.dev`,
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/login rejects wrong password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword@999',
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/login rejects unknown email with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: `missing_${suffix}@codequest.dev`,
      password: 'StrongPassword@123',
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/login succeeds and returns JWT', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.email, testUser.email);
  });

  it('GET /api/auth/me returns 401 without Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  it('GET /api/auth/me returns 401 with tampered JWT', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.value');
    assert.equal(res.status, 401);
  });

  it('GET /api/auth/me returns 200 with valid JWT', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${issuedToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.id, createdUserId);
    assert.equal(res.body.data.user.username, testUser.username);
  });
});
