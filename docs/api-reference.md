# CodeQuest — REST API Reference

Base URL (development): `http://localhost:5000/api`

All responses follow a consistent JSON envelope:
- **Success:** `{ "success": true, "message?": "...", "data": { ... } }`
- **Error:** `{ "success": false, "message": "...", "details?": [ ... ] }`

---

## Health

### `GET /api/health`
Checks Express server and MySQL pool connectivity.
- **Auth:** Public
- **Response `200`:**
  ```json
  {
    "success": true,
    "service": "codequest-api",
    "database": "connected",
    "timestamp": "2026-12-27T16:33:56.000Z"
  }
  ```

---

## Authentication

### `POST /api/auth/register`
Creates a new `student` account (public registration always assigns `role: "student"`), hashes the password with `bcryptjs`, and returns a signed JWT.
- **Auth:** Public
- **Body:**
  ```json
  {
    "username": "maya_codes",
    "fullName": "Maya Nair",
    "email": "maya@example.com",
    "password": "StrongPassword@123"
  }
  ```
- **Responses:** `201 Created`, `400 Bad Request` (validation details), `409 Conflict` (email/username exists).

### `POST /api/auth/login`
Verifies credentials and returns a signed JWT.
- **Auth:** Public
- **Body:** `{ "email": "aarav@codequest.dev", "password": "..." }`
- **Responses:** `200 OK`, `400 Bad Request`, `401 Unauthorized`.

### `GET /api/auth/me`
Returns the authenticated learner's public profile (never exposes `password_hash`).
- **Auth:** `Authorization: Bearer <token>`
- **Responses:** `200 OK`, `401 Unauthorized`.

---

## Courses & Lessons (Phase 4)

### `GET /api/courses`
Lists published courses with optional filters (`?search=&topic=&difficulty=`). Returns distinct `topics`. Uses `optionalAuth` so logged-in users also receive `isEnrolled`, `completedLessons`, and `progressPercent`.

### `GET /api/courses/enrolled`
Lists courses the authenticated learner has enrolled in with completion percentages.
- **Auth:** `Authorization: Bearer <token>`

### `GET /api/courses/:slug`
Returns course details plus ordered `modules` and `lessons`. Uses `optionalAuth` to include per-lesson `isCompleted` and `nextLessonId`.

### `POST /api/courses/:id/enroll`
Idempotently enrolls the authenticated learner (`201` first time, `200` if already enrolled).
- **Auth:** `Authorization: Bearer <token>`

### `GET /api/lessons/:id`
Returns full lesson Markdown content, `starterCode`, `outline`, `prevLesson`, and `nextLesson`.
- **Auth:** `Authorization: Bearer <token>`

### `POST /api/lessons/:id/complete`
Runs a MySQL transaction (`FOR UPDATE`) to mark the lesson complete, award `xpReward` **once** (never double XP), log to `xp_transactions`, update daily streak, and mark `enrollments.completed_at` when all course lessons are finished.
- **Auth:** `Authorization: Bearer <token>`

---

## Challenges & Submissions (Phase 5)

### `GET /api/challenges`
Lists published coding challenges with optional filters (`?search=&difficulty=&language=&status=solved|unsolved`). Uses `optionalAuth` to attach `isSolved` and `attemptsCount`.

### `GET /api/challenges/:idOrSlug`
Returns prompt, `starterCode`, visible `testCases`, `hint`, `isSolved`, and up to 10 recent submissions for the authenticated user.

### `POST /api/challenges/:id/submit`
Validates `submittedCode` and `testsPassed` against the challenge's `test_cases` length, records the attempt in `challenge_submissions`, and uses a MySQL transaction (`FOR UPDATE`) to award XP and update the daily streak **only on the first passing submission**.
- **Auth:** `Authorization: Bearer <token>`
- **Body:** `{ "submittedCode": "function solve(a, b) { return a + b; }", "testsPassed": 3 }`

---

## Demo Accounts (Local Dev Only)
Run `npm run seed:users` inside `server/` to create idempotent local demo accounts (`admin@codequest.dev`, `aarav@codequest.dev`, `diya@codequest.dev`). Default local password: `DEMO_USER_PASSWORD` env var (or `CodeQuest@2026` in dev).
