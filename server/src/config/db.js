import mysql from 'mysql2/promise';
import { env } from './env.js';

/**
 * Shared MySQL connection pool.
 * Reusing connections from a pool is much faster and safer than opening
 * a brand-new database connection for every HTTP request.
 */
export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'Z',
});

/**
 * Verifies the database is reachable with a lightweight query.
 */
export async function testDbConnection() {
  const [rows] = await pool.query('SELECT 1 AS ok');
  return rows[0]?.ok === 1;
}
