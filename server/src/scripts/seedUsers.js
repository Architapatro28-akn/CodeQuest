import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'CodeQuest@2026';

const DEMO_USERS = [
  {
    username: 'admin',
    email: 'admin@codequest.dev',
    fullName: 'CodeQuest Admin',
    role: 'admin',
    bio: 'Platform administrator and curriculum curator.',
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
  },
  {
    username: 'aarav_dev',
    email: 'aarav@codequest.dev',
    fullName: 'Aarav Sharma',
    role: 'student',
    bio: 'BSc CS student exploring JavaScript and SQL.',
    totalXp: 420,
    currentStreak: 4,
    longestStreak: 6,
  },
  {
    username: 'diya_codes',
    email: 'diya@codequest.dev',
    fullName: 'Diya Patel',
    role: 'student',
    bio: 'Frontend enthusiast building responsive web apps.',
    totalXp: 280,
    currentStreak: 3,
    longestStreak: 5,
  },
];

async function seedUsers() {
  try {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    for (const user of DEMO_USERS) {
      await pool.query(
        `INSERT IGNORE INTO users
          (username, email, password_hash, role, full_name, bio, total_xp, current_streak, longest_streak)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.username,
          user.email,
          passwordHash,
          user.role,
          user.fullName,
          user.bio,
          user.totalXp,
          user.currentStreak,
          user.longestStreak,
        ],
      );
    }

    // Link existing courses without an owner to the admin account
    const [[admin]] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', ['admin']);
    if (admin) {
      await pool.query('UPDATE courses SET created_by = ? WHERE created_by IS NULL', [admin.id]);
    }

    console.log('[CodeQuest] Demo users seeded successfully (idempotent).');
  } finally {
    await pool.end();
  }
}

seedUsers().catch((err) => {
  console.error('[CodeQuest] Failed to seed users:', err.message);
  process.exit(1);
});
