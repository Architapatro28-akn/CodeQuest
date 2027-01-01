import { pool } from '../config/db.js';
import { computeLevel } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { calculateUpdatedStreak } from './progressService.js';

/**
 * Records a coding challenge submission inside a MySQL transaction.
 *
 * Security & Architecture note:
 * Untrusted user code is executed safely in the learner's own browser inside
 * an isolated Web Worker (never with eval() on the Express server). The API
 * strictly validates test counts against the DB definition and awards XP ONLY
 * on the learner's first passing submission.
 */
export async function recordChallengeSubmission({
  userId,
  challengeId,
  submittedCode,
  testsPassed,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [challengeRows] = await conn.query(
      `SELECT id, title, xp_reward, JSON_LENGTH(test_cases) AS tests_total
       FROM challenges
       WHERE id = ? AND is_published = TRUE
       LIMIT 1`,
      [challengeId],
    );
    const challenge = challengeRows[0];
    if (!challenge) {
      throw new ApiError(404, 'Challenge not found.');
    }

    const testsTotal = Number(challenge.tests_total || 0);
    const safePassed = Number(testsPassed);
    if (safePassed < 0 || safePassed > testsTotal) {
      throw new ApiError(400, `testsPassed must be between 0 and ${testsTotal}.`);
    }

    const status = testsTotal > 0 && safePassed === testsTotal ? 'passed' : 'failed';

    // Lock user row first to serialize concurrent submissions by the same user
    const [userRows] = await conn.query(
      'SELECT total_xp, current_streak, longest_streak, last_activity_date FROM users WHERE id = ? FOR UPDATE',
      [userId],
    );
    const userRow = userRows[0];

    // Check if this user has already solved the challenge BEFORE inserting the new row
    const [[priorPass]] = await conn.query(
      `SELECT COUNT(*) AS cnt
       FROM challenge_submissions
       WHERE user_id = ? AND challenge_id = ? AND status = 'passed'`,
      [userId, challenge.id],
    );
    const alreadySolved = Number(priorPass.cnt) > 0;

    // Always store submission attempt in history
    const [insertRes] = await conn.query(
      `INSERT INTO challenge_submissions
        (user_id, challenge_id, submitted_code, status, tests_passed, tests_total)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, challenge.id, submittedCode, status, safePassed, testsTotal],
    );

    let xpAwarded = 0;
    let totalXp = Number(userRow.total_xp);
    let currentStreak = Number(userRow.current_streak);
    let longestStreak = Number(userRow.longest_streak);

    if (status === 'passed' && !alreadySolved) {
      xpAwarded = Number(challenge.xp_reward);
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
         VALUES (?, ?, 'challenge', ?, ?)`,
        [userId, xpAwarded, challenge.id, `Solved challenge: ${challenge.title}`],
      );
    }

    await conn.commit();

    return {
      submissionId: insertRes.insertId,
      challengeId: challenge.id,
      status,
      testsPassed: safePassed,
      testsTotal,
      alreadySolved,
      isSolved: status === 'passed' || alreadySolved,
      xpAwarded,
      totalXp,
      level: computeLevel(totalXp),
      currentStreak,
      longestStreak,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
