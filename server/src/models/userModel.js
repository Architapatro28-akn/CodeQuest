import { pool } from '../config/db.js';

const PUBLIC_USER_COLUMNS = `
  id, username, email, role, full_name, bio, avatar_url,
  total_xp, current_streak, longest_streak, last_activity_date, created_at
`;

export function computeLevel(totalXp = 0) {
  return Math.floor(Math.sqrt(Math.max(0, Number(totalXp)) / 100)) + 1;
}

export function formatPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    fullName: row.full_name,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    totalXp: row.total_xp,
    level: computeLevel(row.total_xp),
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
    lastActivityDate: row.last_activity_date,
    createdAt: row.created_at,
  };
}

export async function findUserByEmailWithPassword(email) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_USER_COLUMNS}, password_hash FROM users WHERE email = ? LIMIT 1`,
    [email],
  );
  return rows[0] || null;
}

export async function findUserByEmailOrUsername(email, username) {
  const [rows] = await pool.query(
    'SELECT id, email, username FROM users WHERE email = ? OR username = ? LIMIT 1',
    [email, username],
  );
  return rows[0] || null;
}

export async function findUserPublicById(id) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
    [id],
  );
  return formatPublicUser(rows[0] || null);
}

export async function createUser({ username, email, passwordHash, fullName, role = 'student' }) {
  const [result] = await pool.query(
    `INSERT INTO users (username, email, password_hash, full_name, role)
     VALUES (?, ?, ?, ?, ?)`,
    [username, email, passwordHash, fullName, role],
  );
  return findUserPublicById(result.insertId);
}
