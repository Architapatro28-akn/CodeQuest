import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import request from 'supertest';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { pool } = await import('../src/config/db.js');

const suffix = Date.now();
const testUser = {
  username: `course_tester_${suffix}`,
  fullName: 'Course Tester',
  email: `course_tester_${suffix}@codequest.dev`,
  password: 'StrongPassword@123',
};

let token = '';
let userId = null;
let htmlCourse = null;
let lessonIds = [];

before(async () => {
  const res = await request(app).post('/api/auth/register').send(testUser);
  assert.equal(res.status, 201);
  token = res.body.data.token;
  userId = res.body.data.user.id;
});

after(async () => {
  if (userId) {
    // Cascade deletes enrollments, lesson_progress, xp_transactions
    await pool.query('DELETE FROM users WHERE id = ?', [userId]);
  }
  await pool.end();
});

describe('CodeQuest Phase 4 — Courses, Lessons & Progress API', () => {
  it('GET /api/courses lists 4 seeded courses and distinct topics publicly', async () => {
    const res = await request(app).get('/api/courses');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.courses.length, 4);
    assert.ok(res.body.data.topics.includes('JavaScript'));
    htmlCourse = res.body.data.courses.find((c) => c.slug === 'html-css-foundations');
    assert.ok(htmlCourse);
    assert.equal(htmlCourse.lessonCount, 4);
    assert.equal(htmlCourse.totalXp, 220); // 50 + 50 + 60 + 60
  });

  it('GET /api/courses supports search and difficulty filtering', async () => {
    const bySearch = await request(app).get('/api/courses?search=Python');
    assert.equal(bySearch.status, 200);
    assert.equal(bySearch.body.data.courses.length, 1);
    assert.equal(bySearch.body.data.courses[0].slug, 'python-fundamentals');

    const byDiff = await request(app).get('/api/courses?difficulty=intermediate');
    assert.equal(byDiff.status, 200);
    assert.equal(byDiff.body.data.courses.length, 1);
    assert.equal(byDiff.body.data.courses[0].slug, 'sql-essentials');
  });

  it('GET /api/courses/:slug returns syllabus with modules and lessons', async () => {
    const res = await request(app).get('/api/courses/html-css-foundations');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.course.modules.length, 2);
    lessonIds = res.body.data.course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    assert.equal(lessonIds.length, 4);
    assert.equal(res.body.data.course.isEnrolled, false);
  });

  it('GET /api/courses/:slug returns 404 for unknown slug', async () => {
    const res = await request(app).get('/api/courses/does-not-exist');
    assert.equal(res.status, 404);
  });

  it('POST /api/courses/:id/enroll requires auth (401)', async () => {
    const res = await request(app).post(`/api/courses/${htmlCourse.id}/enroll`);
    assert.equal(res.status, 401);
  });

  it('POST /api/courses/:id/enroll is idempotent (201 first, 200 second)', async () => {
    const first = await request(app)
      .post(`/api/courses/${htmlCourse.id}/enroll`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(first.status, 201);
    assert.equal(first.body.data.alreadyEnrolled, false);

    const second = await request(app)
      .post(`/api/courses/${htmlCourse.id}/enroll`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(second.status, 200);
    assert.equal(second.body.data.alreadyEnrolled, true);
  });

  it('GET /api/courses/enrolled returns enrolled course with 0% progress', async () => {
    const res = await request(app)
      .get('/api/courses/enrolled')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.courses.length, 1);
    assert.equal(res.body.data.courses[0].progressPercent, 0);
  });

  it('GET /api/lessons/:id returns 401 without token and full lesson + outline with token', async () => {
    const unauth = await request(app).get(`/api/lessons/${lessonIds[0]}`);
    assert.equal(unauth.status, 401);

    const res = await request(app)
      .get(`/api/lessons/${lessonIds[0]}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.lesson.prevLesson, null);
    assert.equal(res.body.data.lesson.nextLesson.id, lessonIds[1]);
    assert.equal(res.body.data.lesson.outline.length, 2);
  });

  it('POST /api/lessons/:id/complete awards XP once (idempotent on repeat)', async () => {
    const first = await request(app)
      .post(`/api/lessons/${lessonIds[0]}/complete`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(first.status, 200);
    assert.equal(first.body.data.alreadyCompleted, false);
    assert.equal(first.body.data.xpAwarded, 50);
    assert.equal(first.body.data.totalXp, 50);
    assert.equal(first.body.data.currentStreak, 1);
    assert.equal(first.body.data.courseProgress.progressPercent, 25);

    // Repeat click MUST NOT award duplicate XP
    const second = await request(app)
      .post(`/api/lessons/${lessonIds[0]}/complete`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(second.status, 200);
    assert.equal(second.body.data.alreadyCompleted, true);
    assert.equal(second.body.data.xpAwarded, 0);
    assert.equal(second.body.data.totalXp, 50);
    assert.equal(second.body.data.courseProgress.completedLessons, 1);

    const [[txCount]] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM xp_transactions WHERE user_id = ? AND source_type = "lesson"',
      [userId],
    );
    assert.equal(Number(txCount.cnt), 1);
  });

  it('Completing remaining lessons marks the course complete (100%, 220 XP, Lv 2)', async () => {
    let last = null;
    for (const id of lessonIds.slice(1)) {
      const res = await request(app)
        .post(`/api/lessons/${id}/complete`)
        .set('Authorization', `Bearer ${token}`);
      assert.equal(res.status, 200);
      last = res.body.data;
    }

    assert.equal(last.totalXp, 220);
    assert.equal(last.level, 2);
    assert.equal(last.courseProgress.progressPercent, 100);
    assert.equal(last.courseProgress.courseCompleted, true);
    // Still same day -> streak remains 1
    assert.equal(last.currentStreak, 1);
  });
});
