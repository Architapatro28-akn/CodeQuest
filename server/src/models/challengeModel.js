import { pool } from '../config/db.js';

function parseTestCases(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Lists published challenges with optional search, difficulty, language, and solved/unsolved filters.
 */
export async function listPublishedChallenges({
  search = '',
  difficulty = '',
  language = '',
  status = '',
  userId = null,
} = {}) {
  const params = [];
  const conditions = ['ch.is_published = TRUE'];

  if (search.trim()) {
    conditions.push('(ch.title LIKE ? OR ch.description_md LIKE ?)');
    const pattern = `%${search.trim()}%`;
    params.push(pattern, pattern);
  }

  if (difficulty.trim()) {
    conditions.push('ch.difficulty = ?');
    params.push(difficulty.trim().toLowerCase());
  }

  if (language.trim()) {
    conditions.push('ch.language = ?');
    params.push(language.trim().toLowerCase());
  }

  const userJoin = userId
    ? `LEFT JOIN (
         SELECT
           challenge_id,
           COUNT(*) AS attempts_count,
           SUM(CASE WHEN status = 'passed' THEN 1 ELSE 0 END) AS passed_count
         FROM challenge_submissions
         WHERE user_id = ?
         GROUP BY challenge_id
       ) s ON s.challenge_id = ch.id`
    : '';

  const userSelect = userId
    ? `, COALESCE(s.attempts_count, 0) AS attempts_count,
         (COALESCE(s.passed_count, 0) > 0) AS is_solved`
    : `, 0 AS attempts_count,
         FALSE AS is_solved`;

  const allParams = userId ? [userId, ...params] : params;

  const [rows] = await pool.query(
    `SELECT
       ch.id,
       ch.slug,
       ch.title,
       ch.description_md,
       ch.language,
       ch.difficulty,
       ch.xp_reward,
       ch.lesson_id,
       JSON_LENGTH(ch.test_cases) AS tests_total
       ${userSelect}
     FROM challenges ch
     ${userJoin}
     WHERE ${conditions.join(' AND ')}
     ORDER BY FIELD(ch.difficulty, 'easy', 'medium', 'hard'), ch.id ASC`,
    allParams,
  );

  let results = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.description_md,
    language: row.language,
    difficulty: row.difficulty,
    xpReward: Number(row.xp_reward),
    lessonId: row.lesson_id,
    testsTotal: Number(row.tests_total || 0),
    attemptsCount: Number(row.attempts_count || 0),
    isSolved: Boolean(row.is_solved),
  }));

  if (userId && status === 'solved') {
    results = results.filter((c) => c.isSolved);
  } else if (userId && status === 'unsolved') {
    results = results.filter((c) => !c.isSolved);
  }

  return results;
}

/**
 * Fetches a single published challenge by numeric ID or slug,
 * including visible test cases and the user's recent submission history.
 */
export async function findChallengeDetail(idOrSlug, userId = null) {
  const isNumeric = /^\d+$/.test(String(idOrSlug));
  const [rows] = await pool.query(
    `SELECT id, lesson_id, slug, title, description_md, language, difficulty,
            starter_code, test_cases, hint, xp_reward
     FROM challenges
     WHERE ${isNumeric ? 'id = ?' : 'slug = ?'} AND is_published = TRUE
     LIMIT 1`,
    [isNumeric ? Number(idOrSlug) : String(idOrSlug)],
  );

  const row = rows[0];
  if (!row) return null;

  let submissions = [];
  let isSolved = false;

  if (userId) {
    const [subRows] = await pool.query(
      `SELECT id, status, tests_passed, tests_total, submitted_at
       FROM challenge_submissions
       WHERE user_id = ? AND challenge_id = ?
       ORDER BY submitted_at DESC, id DESC
       LIMIT 10`,
      [userId, row.id],
    );
    submissions = subRows.map((s) => ({
      id: s.id,
      status: s.status,
      testsPassed: Number(s.tests_passed),
      testsTotal: Number(s.tests_total),
      submittedAt: s.submitted_at,
    }));

    const [[solvedRow]] = await pool.query(
      `SELECT COUNT(*) AS cnt FROM challenge_submissions
       WHERE user_id = ? AND challenge_id = ? AND status = 'passed'`,
      [userId, row.id],
    );
    isSolved = Number(solvedRow.cnt) > 0;
  }

  const testCases = parseTestCases(row.test_cases);

  return {
    id: row.id,
    lessonId: row.lesson_id,
    slug: row.slug,
    title: row.title,
    descriptionMd: row.description_md,
    language: row.language,
    difficulty: row.difficulty,
    starterCode: row.starter_code.replace(/\\n/g, '\n'),
    testCases,
    testsTotal: testCases.length,
    hint: row.hint,
    xpReward: Number(row.xp_reward),
    isSolved,
    submissions,
  };
}
