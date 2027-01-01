import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { pool } = await import('../src/config/db.js');

const suffix = Date.now();
const testUser = {
  username: `ch_tester_${suffix}`,
  fullName: 'Challenge Tester',
  email: `ch_tester_${suffix}@codequest.dev`,
  password: 'StrongPassword@123',
};

let token = '';
let userId = null;
let easyChallenge = null;

before(async () => {
  const res = await request(app).post('/api/auth/register').send(testUser);
  assert.equal(res.status, 201);
  token = res.body.data.token;
  userId = res.body.data.user.id;
});

after(async () => {
  if (userId) {
    await pool.query('DELETE FROM users WHERE id = ?', [userId]);
  }
  await pool.end();
});

describe('CodeQuest Phase 5 — Challenges & Submissions API', () => {
  it('GET /api/challenges lists all 6 seeded JS challenges publicly', async () => {
    const res = await request(app).get('/api/challenges');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.challenges.length, 6);
    easyChallenge = res.body.data.challenges.find((c) => c.slug === 'sum-two-numbers');
    assert.ok(easyChallenge);
    assert.equal(easyChallenge.testsTotal, 3);
    assert.equal(easyChallenge.xpReward, 100);
  });

  it('GET /api/challenges filters by difficulty and search', async () => {
    const easyRes = await request(app).get('/api/challenges?difficulty=easy');
    assert.equal(easyRes.status, 200);
    assert.equal(easyRes.body.data.challenges.length, 3);

    const searchRes = await request(app).get('/api/challenges?search=FizzBuzz');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.challenges.length, 1);
    assert.equal(searchRes.body.data.challenges[0].slug, 'fizzbuzz-sequence');
  });

  it('GET /api/challenges/:slug returns starterCode, testCases, and hint', async () => {
    const res = await request(app).get('/api/challenges/sum-two-numbers');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.challenge.testCases.length, 3);
    assert.ok(res.body.data.challenge.starterCode.includes('function solve'));
    assert.ok(res.body.data.challenge.hint);
  });

  it('GET /api/challenges/:slug returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/challenges/nonexistent-challenge');
    assert.equal(res.status, 404);
  });

  it('POST /api/challenges/:id/submit requires authentication (401)', async () => {
    const res = await request(app)
      .post(`/api/challenges/${easyChallenge.id}/submit`)
      .send({ submittedCode: 'function solve(a,b){return a+b;}', testsPassed: 3 });
    assert.equal(res.status, 401);
  });

  it('POST /api/challenges/:id/submit rejects impossible testsPassed > testsTotal (400)', async () => {
    const res = await request(app)
      .post(`/api/challenges/${easyChallenge.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ submittedCode: 'function solve(a,b){return a+b;}', testsPassed: 99 });
    assert.equal(res.status, 400);
  });

  it('Failing submission records failed attempt and awards 0 XP', async () => {
    const res = await request(app)
      .post(`/api/challenges/${easyChallenge.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ submittedCode: 'function solve(a,b){return a-b;}', testsPassed: 1 });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'failed');
    assert.equal(res.body.data.xpAwarded, 0);
    assert.equal(res.body.data.totalXp, 0);
    assert.equal(res.body.data.isSolved, false);
  });

  it('First passing submission awards XP once and updates streak', async () => {
    const res = await request(app)
      .post(`/api/challenges/${easyChallenge.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ submittedCode: 'function solve(a,b){return a+b;}', testsPassed: 3 });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'passed');
    assert.equal(res.body.data.alreadySolved, false);
    assert.equal(res.body.data.xpAwarded, 100);
    assert.equal(res.body.data.totalXp, 100);
    assert.equal(res.body.data.level, 2);
    assert.equal(res.body.data.currentStreak, 1);
  });

  it('Repeat passing submission logs history without awarding duplicate XP', async () => {
    const res = await request(app)
      .post(`/api/challenges/${easyChallenge.id}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .send({ submittedCode: 'const solve = (a, b) => a + b;', testsPassed: 3 });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'passed');
    assert.equal(res.body.data.alreadySolved, true);
    assert.equal(res.body.data.xpAwarded, 0);
    assert.equal(res.body.data.totalXp, 100);

    const [[txCount]] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM xp_transactions WHERE user_id = ? AND source_type = "challenge"',
      [userId],
    );
    assert.equal(Number(txCount.cnt), 1);

    const detail = await request(app)
      .get('/api/challenges/sum-two-numbers')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(detail.body.data.challenge.isSolved, true);
    assert.equal(detail.body.data.challenge.submissions.length, 3);
  });
});
