-- =============================================================================
-- CodeQuest — Initial Database Schema (MySQL 8.0+)
-- Migration: 001_initial_schema.sql
--
-- Design goals:
--   1. Normalized to 3NF (courses -> modules -> lessons).
--   2. Strong referential integrity via FOREIGN KEY constraints.
--   3. Duplicate-prevention via UNIQUE constraints (e.g., no double XP/badges).
--   4. Indexed columns for fast leaderboards and catalog filtering.
--   5. Safe to re-run (uses CREATE TABLE IF NOT EXISTS).
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- -----------------------------------------------------------------------------
-- 1. users — Learner & Admin accounts plus cached gamification totals
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  full_name VARCHAR(100) NOT NULL,
  bio TEXT NULL,
  avatar_url VARCHAR(500) NULL,
  total_xp INT UNSIGNED NOT NULL DEFAULT 0,
  current_streak INT UNSIGNED NOT NULL DEFAULT 0,
  longest_streak INT UNSIGNED NOT NULL DEFAULT 0,
  last_activity_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_username UNIQUE (username),
  CONSTRAINT uq_users_email UNIQUE (email),
  INDEX idx_users_total_xp (total_xp DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. courses — Structured learning tracks (HTML/CSS, JavaScript, Python, SQL)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  topic VARCHAR(60) NOT NULL,
  difficulty ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
  thumbnail_url VARCHAR(500) NULL,
  estimated_hours DECIMAL(4,1) NOT NULL DEFAULT 2.0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_courses_slug UNIQUE (slug),
  CONSTRAINT fk_courses_created_by FOREIGN KEY (created_by)
    REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_courses_filter (is_published, topic, difficulty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. modules — Ordered chapters inside a course
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS modules (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  course_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_modules_course FOREIGN KEY (course_id)
    REFERENCES courses(id) ON DELETE CASCADE,
  CONSTRAINT uq_modules_course_order UNIQUE (course_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. lessons — Individual learning units inside a module
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lessons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  module_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  content_md LONGTEXT NOT NULL,
  starter_code TEXT NULL,
  xp_reward INT UNSIGNED NOT NULL DEFAULT 50,
  sort_order INT UNSIGNED NOT NULL DEFAULT 1,
  estimated_minutes INT UNSIGNED NOT NULL DEFAULT 10,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lessons_module FOREIGN KEY (module_id)
    REFERENCES modules(id) ON DELETE CASCADE,
  CONSTRAINT uq_lessons_module_order UNIQUE (module_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. enrollments — Which learners joined which courses
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  course_id INT UNSIGNED NOT NULL,
  enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  CONSTRAINT fk_enrollments_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_course FOREIGN KEY (course_id)
    REFERENCES courses(id) ON DELETE CASCADE,
  CONSTRAINT uq_enrollments_user_course UNIQUE (user_id, course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. lesson_progress — Per-learner completion state for each lesson
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lesson_progress (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  lesson_id INT UNSIGNED NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lesson_progress_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_lesson_progress_lesson FOREIGN KEY (lesson_id)
    REFERENCES lessons(id) ON DELETE CASCADE,
  CONSTRAINT uq_lesson_progress_user_lesson UNIQUE (user_id, lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. challenges — Hands-on coding problems with JSON test cases
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS challenges (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lesson_id INT UNSIGNED NULL,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(150) NOT NULL,
  description_md TEXT NOT NULL,
  language VARCHAR(30) NOT NULL DEFAULT 'javascript',
  difficulty ENUM('easy', 'medium', 'hard') NOT NULL DEFAULT 'easy',
  starter_code TEXT NOT NULL,
  test_cases JSON NOT NULL,
  hint TEXT NULL,
  xp_reward INT UNSIGNED NOT NULL DEFAULT 100,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_challenges_slug UNIQUE (slug),
  CONSTRAINT fk_challenges_lesson FOREIGN KEY (lesson_id)
    REFERENCES lessons(id) ON DELETE SET NULL,
  INDEX idx_challenges_filter (is_published, difficulty, language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. challenge_submissions — Every learner attempt & test pass count
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS challenge_submissions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  challenge_id INT UNSIGNED NOT NULL,
  submitted_code LONGTEXT NOT NULL,
  status ENUM('passed', 'failed') NOT NULL,
  tests_passed INT UNSIGNED NOT NULL DEFAULT 0,
  tests_total INT UNSIGNED NOT NULL DEFAULT 0,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_submissions_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_submissions_challenge FOREIGN KEY (challenge_id)
    REFERENCES challenges(id) ON DELETE CASCADE,
  INDEX idx_submissions_user_challenge (user_id, challenge_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. badges — Achievement definitions (XP, streaks, lessons, challenges)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS badges (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(60) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL,
  icon VARCHAR(30) NOT NULL,
  criteria_type ENUM('xp', 'streak', 'lessons', 'challenges') NOT NULL,
  criteria_value INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_badges_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. user_badges — Earned badges per learner (no duplicates allowed)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_badges (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  badge_id INT UNSIGNED NOT NULL,
  earned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_badges_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_badges_badge FOREIGN KEY (badge_id)
    REFERENCES badges(id) ON DELETE CASCADE,
  CONSTRAINT uq_user_badges_user_badge UNIQUE (user_id, badge_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 11. xp_transactions — Immutable XP ledger for charts & weekly leaderboards
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS xp_transactions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  points INT NOT NULL,
  source_type ENUM('lesson', 'challenge', 'streak_bonus', 'badge') NOT NULL,
  source_id INT UNSIGNED NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_xp_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_xp_user_date (user_id, created_at),
  INDEX idx_xp_date (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 12. ai_tutor_logs — Prompt/response history for Phase 7 AI Tutor
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_tutor_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  context_type ENUM('lesson', 'challenge', 'playground', 'general') NOT NULL DEFAULT 'general',
  context_id INT UNSIGNED NULL,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  provider VARCHAR(40) NOT NULL DEFAULT 'mock',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tutor_logs_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tutor_user_date (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
