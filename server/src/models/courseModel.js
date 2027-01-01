import { pool } from '../config/db.js';

/**
 * Lists published courses with optional search, topic, and difficulty filters.
 * When userId is provided, includes enrollment status and completed lesson count.
 */
export async function listPublishedCourses({ search = '', topic = '', difficulty = '', userId = null } = {}) {
  const params = [];
  const conditions = ['c.is_published = TRUE'];

  if (search.trim()) {
    conditions.push('(c.title LIKE ? OR c.description LIKE ? OR c.topic LIKE ?)');
    const pattern = `%${search.trim()}%`;
    params.push(pattern, pattern, pattern);
  }

  if (topic.trim()) {
    conditions.push('c.topic = ?');
    params.push(topic.trim());
  }

  if (difficulty.trim()) {
    conditions.push('c.difficulty = ?');
    params.push(difficulty.trim().toLowerCase());
  }

  const joinUser = userId
    ? `LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?
       LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ? AND lp.is_completed = TRUE`
    : '';

  const userSelect = userId
    ? `, (e.id IS NOT NULL) AS is_enrolled,
         e.enrolled_at,
         e.completed_at,
         COUNT(DISTINCT lp.lesson_id) AS completed_lessons`
    : `, FALSE AS is_enrolled,
         NULL AS enrolled_at,
         NULL AS completed_at,
         0 AS completed_lessons`;

  const allParams = userId ? [userId, userId, ...params] : params;

  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.slug,
       c.title,
       c.description,
       c.topic,
       c.difficulty,
       c.thumbnail_url,
       c.estimated_hours,
       COUNT(DISTINCT m.id) AS module_count,
       COUNT(DISTINCT l.id) AS lesson_count,
       COALESCE(SUM(DISTINCT l.xp_reward), 0) AS sample_xp
       ${userSelect}
     FROM courses c
     LEFT JOIN modules m ON m.course_id = c.id
     LEFT JOIN lessons l ON l.module_id = m.id
     ${joinUser}
     WHERE ${conditions.join(' AND ')}
     GROUP BY c.id
     ORDER BY c.id ASC`,
    allParams,
  );

  // Accurate total XP per course using a separate clean subquery avoids DISTINCT sum collisions
  const [xpRows] = await pool.query(
    `SELECT m.course_id, COALESCE(SUM(l.xp_reward), 0) AS total_xp
     FROM modules m
     JOIN lessons l ON l.module_id = m.id
     GROUP BY m.course_id`,
  );
  const xpMap = new Map(xpRows.map((row) => [row.course_id, Number(row.total_xp)]));

  return rows.map((row) => {
    const lessonCount = Number(row.lesson_count);
    const completedLessons = Number(row.completed_lessons);
    const progressPercent = lessonCount > 0 ? Math.round((completedLessons / lessonCount) * 100) : 0;

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      topic: row.topic,
      difficulty: row.difficulty,
      thumbnailUrl: row.thumbnail_url,
      estimatedHours: Number(row.estimated_hours),
      moduleCount: Number(row.module_count),
      lessonCount,
      totalXp: xpMap.get(row.id) || 0,
      isEnrolled: Boolean(row.is_enrolled),
      enrolledAt: row.enrolled_at,
      completedAt: row.completed_at,
      completedLessons,
      progressPercent,
    };
  });
}

/**
 * Returns distinct topics from published courses for filter chips.
 */
export async function listCourseTopics() {
  const [rows] = await pool.query(
    'SELECT DISTINCT topic FROM courses WHERE is_published = TRUE ORDER BY topic ASC',
  );
  return rows.map((row) => row.topic);
}

/**
 * Fetches a single published course with its ordered modules and lessons.
 * Includes enrollment & per-lesson completion state when userId is provided.
 */
export async function findCourseDetailBySlug(slug, userId = null) {
  const [courseRows] = await pool.query(
    `SELECT id, slug, title, description, topic, difficulty, thumbnail_url, estimated_hours, is_published
     FROM courses
     WHERE slug = ? AND is_published = TRUE
     LIMIT 1`,
    [slug],
  );
  const course = courseRows[0];
  if (!course) return null;

  const [moduleRows] = await pool.query(
    `SELECT id, course_id, title, description, sort_order
     FROM modules
     WHERE course_id = ?
     ORDER BY sort_order ASC, id ASC`,
    [course.id],
  );

  const [lessonRows] = await pool.query(
    `SELECT
       l.id,
       l.module_id,
       l.title,
       l.xp_reward,
       l.sort_order,
       l.estimated_minutes,
       ${userId ? 'COALESCE(lp.is_completed, FALSE)' : 'FALSE'} AS is_completed,
       ${userId ? 'lp.completed_at' : 'NULL'} AS completed_at
     FROM lessons l
     JOIN modules m ON m.id = l.module_id
     ${userId ? 'LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?' : ''}
     WHERE m.course_id = ?
     ORDER BY m.sort_order ASC, l.sort_order ASC, l.id ASC`,
    userId ? [userId, course.id] : [course.id],
  );

  let enrollment = null;
  if (userId) {
    const [enrollRows] = await pool.query(
      'SELECT id, enrolled_at, completed_at FROM enrollments WHERE user_id = ? AND course_id = ? LIMIT 1',
      [userId, course.id],
    );
    enrollment = enrollRows[0] || null;
  }

  const lessonsByModule = new Map();
  let totalLessons = 0;
  let completedLessons = 0;
  let totalXp = 0;
  let firstLessonId = null;
  let nextLessonId = null;

  for (const l of lessonRows) {
    totalLessons += 1;
    totalXp += Number(l.xp_reward);
    const completed = Boolean(l.is_completed);
    if (completed) completedLessons += 1;
    if (firstLessonId === null) firstLessonId = l.id;
    if (!completed && nextLessonId === null) nextLessonId = l.id;

    const formatted = {
      id: l.id,
      moduleId: l.module_id,
      title: l.title,
      xpReward: Number(l.xp_reward),
      sortOrder: Number(l.sort_order),
      estimatedMinutes: Number(l.estimated_minutes),
      isCompleted: completed,
      completedAt: l.completed_at,
    };

    if (!lessonsByModule.has(l.module_id)) {
      lessonsByModule.set(l.module_id, []);
    }
    lessonsByModule.get(l.module_id).push(formatted);
  }

  const modules = moduleRows.map((m) => ({
    id: m.id,
    title: m.title,
    description: m.description,
    sortOrder: Number(m.sort_order),
    lessons: lessonsByModule.get(m.id) || [],
  }));

  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    description: course.description,
    topic: course.topic,
    difficulty: course.difficulty,
    thumbnailUrl: course.thumbnail_url,
    estimatedHours: Number(course.estimated_hours),
    moduleCount: modules.length,
    lessonCount: totalLessons,
    totalXp,
    isEnrolled: Boolean(enrollment),
    enrolledAt: enrollment?.enrolled_at || null,
    completedAt: enrollment?.completed_at || null,
    completedLessons,
    progressPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    nextLessonId: nextLessonId || firstLessonId,
    modules,
  };
}

export async function findPublishedCourseById(courseId) {
  const [rows] = await pool.query(
    'SELECT id, slug, title FROM courses WHERE id = ? AND is_published = TRUE LIMIT 1',
    [courseId],
  );
  return rows[0] || null;
}

/**
 * Idempotent enrollment: safe if learner clicks Enroll multiple times.
 */
export async function enrollUserInCourse(userId, courseId) {
  const [insertRes] = await pool.query(
    'INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)',
    [userId, courseId],
  );

  const [rows] = await pool.query(
    'SELECT id, user_id, course_id, enrolled_at, completed_at FROM enrollments WHERE user_id = ? AND course_id = ? LIMIT 1',
    [userId, courseId],
  );

  return {
    alreadyEnrolled: insertRes.affectedRows === 0,
    enrollment: {
      id: rows[0].id,
      courseId: rows[0].course_id,
      enrolledAt: rows[0].enrolled_at,
      completedAt: rows[0].completed_at,
    },
  };
}

/**
 * Lists all courses a learner is currently enrolled in with progress percentages.
 */
export async function listEnrolledCourses(userId) {
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.slug,
       c.title,
       c.topic,
       c.difficulty,
       c.estimated_hours,
       e.enrolled_at,
       e.completed_at,
       COUNT(DISTINCT l.id) AS lesson_count,
       COUNT(DISTINCT lp.lesson_id) AS completed_lessons
     FROM enrollments e
     JOIN courses c ON c.id = e.course_id
     LEFT JOIN modules m ON m.course_id = c.id
     LEFT JOIN lessons l ON l.module_id = m.id
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = e.user_id AND lp.is_completed = TRUE
     WHERE e.user_id = ? AND c.is_published = TRUE
     GROUP BY c.id, e.id
     ORDER BY e.enrolled_at DESC`,
    [userId],
  );

  return rows.map((row) => {
    const lessonCount = Number(row.lesson_count);
    const completedLessons = Number(row.completed_lessons);
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      topic: row.topic,
      difficulty: row.difficulty,
      estimatedHours: Number(row.estimated_hours),
      enrolledAt: row.enrolled_at,
      completedAt: row.completed_at,
      lessonCount,
      completedLessons,
      progressPercent: lessonCount > 0 ? Math.round((completedLessons / lessonCount) * 100) : 0,
    };
  });
}
