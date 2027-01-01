import { pool } from '../config/db.js';

/**
 * Fetches full lesson content plus course/module context, completion status,
 * ordered module navigation, and previous/next lesson IDs.
 */
export async function findLessonWithContext(lessonId, userId) {
  const [rows] = await pool.query(
    `SELECT
       l.id,
       l.module_id,
       l.title,
       l.content_md,
       l.starter_code,
       l.xp_reward,
       l.sort_order,
       l.estimated_minutes,
       m.title AS module_title,
       m.sort_order AS module_order,
       c.id AS course_id,
       c.slug AS course_slug,
       c.title AS course_title,
       c.topic AS course_topic,
       c.difficulty AS course_difficulty,
       COALESCE(lp.is_completed, FALSE) AS is_completed,
       lp.completed_at
     FROM lessons l
     JOIN modules m ON m.id = l.module_id
     JOIN courses c ON c.id = m.course_id
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
     WHERE l.id = ? AND c.is_published = TRUE
     LIMIT 1`,
    [userId, lessonId],
  );

  const lesson = rows[0];
  if (!lesson) return null;

  // Ordered sequence of all lessons inside this course for sidebar & prev/next nav
  const [sequenceRows] = await pool.query(
    `SELECT
       l.id,
       l.title,
       l.module_id,
       m.title AS module_title,
       m.sort_order AS module_order,
       l.sort_order AS lesson_order,
       COALESCE(lp.is_completed, FALSE) AS is_completed
     FROM lessons l
     JOIN modules m ON m.id = l.module_id
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
     WHERE m.course_id = ?
     ORDER BY m.sort_order ASC, l.sort_order ASC, l.id ASC`,
    [userId, lesson.course_id],
  );

  const currentIdx = sequenceRows.findIndex((item) => item.id === lesson.id);
  const prevLesson = currentIdx > 0 ? { id: sequenceRows[currentIdx - 1].id, title: sequenceRows[currentIdx - 1].title } : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < sequenceRows.length - 1
      ? { id: sequenceRows[currentIdx + 1].id, title: sequenceRows[currentIdx + 1].title }
      : null;

  // Group sidebar outline by module
  const outlineModules = [];
  const moduleMap = new Map();
  for (const row of sequenceRows) {
    if (!moduleMap.has(row.module_id)) {
      const mod = {
        id: row.module_id,
        title: row.module_title,
        lessons: [],
      };
      moduleMap.set(row.module_id, mod);
      outlineModules.push(mod);
    }
    moduleMap.get(row.module_id).lessons.push({
      id: row.id,
      title: row.title,
      isCompleted: Boolean(row.is_completed),
    });
  }

  return {
    id: lesson.id,
    title: lesson.title,
    contentMd: lesson.content_md,
    starterCode: lesson.starter_code,
    xpReward: Number(lesson.xp_reward),
    estimatedMinutes: Number(lesson.estimated_minutes),
    isCompleted: Boolean(lesson.is_completed),
    completedAt: lesson.completed_at,
    module: {
      id: lesson.module_id,
      title: lesson.module_title,
    },
    course: {
      id: lesson.course_id,
      slug: lesson.course_slug,
      title: lesson.course_title,
      topic: lesson.course_topic,
      difficulty: lesson.course_difficulty,
    },
    prevLesson,
    nextLesson,
    outline: outlineModules,
  };
}
