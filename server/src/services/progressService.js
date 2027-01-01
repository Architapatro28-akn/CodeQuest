import { pool } from '../config/db.js';
import { computeLevel } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Helper to compute updated streak values using UTC calendar dates (YYYY-MM-DD).
 */
export function calculateUpdatedStreak(lastActivityDate, currentStreak = 0, longestStreak = 0) {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  let lastStr = null;
  if (lastActivityDate) {
    lastStr =
      lastActivityDate instanceof Date
        ? lastActivityDate.toISOString().slice(0, 10)
        : String(lastActivityDate).slice(0, 10);
  }

  if (lastStr === todayStr) {
    // Already active today — keep streak unchanged
    return {
      currentStreak: Number(currentStreak) || 1,
      longestStreak: Math.max(Number(longestStreak) || 1, Number(currentStreak) || 1),
      lastActivityDate: todayStr,
    };
  }

  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const nextStreak = lastStr === yesterdayStr ? Number(currentStreak) + 1 : 1;
  const nextLongest = Math.max(Number(longestStreak) || 0, nextStreak);

  return {
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActivityDate: todayStr,
  };
}

/**
 * Atomically marks a lesson complete inside a MySQL transaction.
 * Guarantees idempotency: completing the same lesson twice NEVER awards duplicate XP.
 */
export async function completeLessonTransaction(userId, lessonId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Verify lesson exists and lock no unnecessary rows
    const [lessonRows] = await conn.query(
      `SELECT l.id, l.title, l.xp_reward, m.course_id
       FROM lessons l
       JOIN modules m ON m.id = l.module_id
       JOIN courses c ON c.id = m.course_id
       WHERE l.id = ? AND c.is_published = TRUE
       LIMIT 1`,
      [lessonId],
    );
    const lesson = lessonRows[0];
    if (!lesson) {
      throw new ApiError(404, 'Lesson not found.');
    }

    // 2. Ensure the learner is enrolled in the parent course (auto-enroll cleanly)
    await conn.query(
      'INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)',
      [userId, lesson.course_id],
    );

    // 3. Check existing progress row with FOR UPDATE so concurrent double-clicks cannot award twice
    const [progressRows] = await conn.query(
      'SELECT id, is_completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ? FOR UPDATE',
      [userId, lessonId],
    );

    const alreadyCompleted = Boolean(progressRows[0]?.is_completed);
    let xpAwarded = 0;

    // 4. Lock user row to compute XP + streak accurately
    const [userRows] = await conn.query(
      'SELECT total_xp, current_streak, longest_streak, last_activity_date FROM users WHERE id = ? FOR UPDATE',
      [userId],
    );
    const userRow = userRows[0];

    let totalXp = Number(userRow.total_xp);
    let currentStreak = Number(userRow.current_streak);
    let longestStreak = Number(userRow.longest_streak);

    if (!alreadyCompleted) {
      if (progressRows[0]) {
        await conn.query(
          'UPDATE lesson_progress SET is_completed = TRUE, completed_at = CURRENT_TIMESTAMP WHERE id = ?',
          [progressRows[0].id],
        );
      } else {
        await conn.query(
          'INSERT INTO lesson_progress (user_id, lesson_id, is_completed, completed_at) VALUES (?, ?, TRUE, CURRENT_TIMESTAMP)',
          [userId, lessonId],
        );
      }

      xpAwarded = Number(lesson.xp_reward);
      totalXp += xpAwarded;

      const streak = calculateUpdatedStreak(userRow.last_activity_date, currentStreak, longestStreak);
      currentStreak = streak.currentStreak;
      longestStreak = streak.longestStreak;

      await conn.query(
        `UPDATE users
         SET total_xp = ?, current_streak = ?, longest_streak = ?, last_activity_date = ?
         WHERE id = ?`,
        [totalXp, currentStreak, longestStreak, streak.lastActivityDate, userId],
      );

      await conn.query(
        `INSERT INTO xp_transactions (user_id, points, source_type, source_id, description)
         VALUES (?, ?, 'lesson', ?, ?)`,
        [userId, xpAwarded, lesson.id, `Completed lesson: ${lesson.title}`],
      );
    }

    // 5. Check whether the entire course is now completed
    const [[counts]] = await conn.query(
      `SELECT
         COUNT(DISTINCT l.id) AS total_lessons,
         COUNT(DISTINCT lp.lesson_id) AS completed_lessons
       FROM modules m
       JOIN lessons l ON l.module_id = m.id
       LEFT JOIN lesson_progress lp
         ON lp.lesson_id = l.id AND lp.user_id = ? AND lp.is_completed = TRUE
       WHERE m.course_id = ?`,
      [userId, lesson.course_id],
    );

    const totalLessons = Number(counts.total_lessons);
    const completedLessons = Number(counts.completed_lessons);
    const courseCompleted = totalLessons > 0 && completedLessons >= totalLessons;

    if (courseCompleted) {
      await conn.query(
        'UPDATE enrollments SET completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP) WHERE user_id = ? AND course_id = ?',
        [userId, lesson.course_id],
      );
    }

    await conn.commit();

    return {
      lessonId: lesson.id,
      courseId: lesson.course_id,
      alreadyCompleted,
      xpAwarded,
      totalXp,
      level: computeLevel(totalXp),
      currentStreak,
      longestStreak,
      courseProgress: {
        completedLessons,
        totalLessons,
        progressPercent: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
        courseCompleted,
      },
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
