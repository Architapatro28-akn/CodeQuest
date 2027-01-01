# CodeQuest Phase-by-Phase Testing Checklist

Every phase must pass its verification checks before moving forward.

---

## Phase 0 — Repository Foundation & Config
- [x] Local repository cloned from `Architapatro28-akn/CodeQuest`
- [x] Folder skeleton matches the approved blueprint (`client/`, `server/`, `database/`, `docs/`)
- [x] `.gitignore` excludes `node_modules`, `.env`, logs, and build artifacts (while allowing `.env.example`)
- [x] `server/.env.example` and `client/.env.example` contain only placeholder values (no real secrets)
- [x] `docker-compose.yml` validates cleanly with Docker Compose
- [x] Initial commit created cleanly on `main` and pushed to GitHub (`c898633`)

---

## Phase 1 — Database Layer (MySQL 8.0)
- [x] `codequest-mysql` Docker container started and passed healthcheck (`mysql:8.0`)
- [x] `database/migrations/001_initial_schema.sql` executed cleanly with all **12 tables** created
- [x] `database/seeds/001_sample_data.sql` executed cleanly (`4` courses, `8` modules, `16` lessons, `6` challenges, `8` badges)
- [x] Re-running migration + seed confirmed **idempotent** (exact same row counts, zero duplicate rows)
- [x] All `challenges.test_cases` validated with MySQL `JSON_LENGTH()`
- [x] Foreign keys, unique constraints, and `courses -> modules -> lessons` joins verified
- [x] ER diagram and 3NF normalization notes documented in `docs/er-diagram.md`

---

## Phase 2 — Backend Core & JWT Authentication API
- [x] Express server structured cleanly (`config/`, `middleware/`, `routes/`, `controllers/`, `services/`, `models/`, `utils/`)
- [x] `server/.env` generated locally and verified ignored by Git
- [x] `npm run seed:users` verified idempotent (`admin`, `aarav_dev`, `diya_codes` with real `bcryptjs` hashes)
- [x] Automated API test suite (`npm test`) — **12/12 passing** against live MySQL 8.0:
  - `GET /api/health` (`200`, `database: connected`) & unknown route (`404`)
  - `POST /api/auth/register` validation (`400`), creation (`201`, no `password_hash`, privilege escalation blocked), duplicate email/username (`409`)
  - `POST /api/auth/login` wrong password/unknown email (`401`), valid login (`200` + JWT)
  - `GET /api/auth/me` missing/tampered token (`401`), valid token (`200`)
- [x] API documented in `docs/api-reference.md`

---

## Phase 3 — Frontend Shell, CSS Design System & Auth UI
- [x] React 18 + Vite + React Router + Lucide scaffolded in `client/`
- [x] Vanilla CSS design tokens (`variables.css`, `reset.css`, `global.css`, `responsive.css`) with Light/Dark theme persistence
- [x] `AuthContext`, `ThemeContext`, `ToastContext`, `ProtectedRoute`, `GuestOnlyRoute`, and shared `/api` client wrapper
- [x] `client/.env.example` uses `VITE_API_BASE_URL=/api` (same-origin Vite proxy -> Express `:5000`) and `public/favicon.svg` eliminates 404
- [x] Production build (`npm run build`) succeeded cleanly (`16.07 kB` CSS / `202.27 kB` JS, `3.13s`)
- [x] Browser UI verification passed for:
  - Desktop (`1280×800`) home page, interactive `quest.js` Run/Reset preview, Light/Dark mode toggle
  - Tablet (`768×1024`) & Mobile (`390×844`) responsive layout with zero horizontal overflow + mobile drawer
  - Unauthenticated `/dashboard` redirect to `/login`
- [x] End-to-end Vite proxy auth flow verified via `curl` (`POST /api/auth/login` `200`/`401` + `GET /api/auth/me` returning `Aarav Sharma`, `420 XP`, `Lv 3`, `4d streak`). Note: the sandboxed browser verifier hit an environment-side `403` on auth `POST` inside its preview proxy, so re-confirm the login click directly when running locally.

---

## Phase 4 — Courses, Modules, Lessons & Progress Tracking
- [x] Backend Courses/Lessons/Progress API (`optionalAuth`, `courseModel.js`, `lessonModel.js`, transactional `progressService.js`, controllers, routes)
- [x] Automated test suite (`npm test`) — **22/22 passing** (12 auth + 10 courses/progress):
  - Catalog listing (4 courses, distinct topics), search & difficulty filters, syllabus details, `404` unknown slug
  - Auth guard (`401`) and idempotent enrollment (`201` then `200`)
  - Enrolled courses list, lesson outline & prev/next navigation
  - **Transactional idempotency:** completing the same lesson twice awards XP **only once** (`xp_transactions` count = 1)
  - Full course completion marks course `100%`, `220 XP`, `Lv 2`, streak `1d`
- [x] React UI: `CoursesPage`, `CourseDetailPage`, `LessonPage`, `CourseCard`, XSS-safe `MarkdownViewer`, Dashboard enrolled courses, Navbar/Footer/HomePage links (preserving custom `teacher.png` hero avatar)
- [x] Production build (`npm run build`) succeeded cleanly (`24.18 kB` CSS / `224.31 kB` JS)
- [x] Browser check verified desktop/mobile (`390×844`) zero overflow on `/courses/html-css-foundations` and caught/fixed `.hero-grid .code-window` symmetry on desktop
- [x] Vite proxy `curl` verified `/api/courses`, `?difficulty=intermediate`, and `/api/courses/html-css-foundations`

---

## Phase 5 — Interactive Coding Challenges & In-Browser Playground
- [x] Backend Challenges API (`challengeModel.js`, transactional `challengeService.js`, controller, routes mounted at `/api/challenges`)
- [x] Automated test suite (`npm test`) — **31/31 passing** (12 auth + 10 courses + 9 challenges):
  - List all 6 challenges, filter by difficulty/search, fetch by slug, `404` unknown
  - Auth guard (`401`) and bounds check rejecting `testsPassed > testsTotal` (`400`)
  - Failed attempt logs `status='failed'` with `0` XP
  - First pass awards XP (`+100`, `Lv 2`, streak `1d`); repeat pass saves history with `0` duplicate XP (`xp_transactions` count = `1`)
- [x] Isolated Blob Web Worker JavaScript sandbox (`client/src/utils/jsSandbox.js`) with 2s timeout against infinite loops and `console.log` capture — verified pass, fail, and missing `solve()` cases directly
- [x] React UI: `CodeEditor.jsx`, `TestResultsPanel.jsx`, `ChallengesPage.jsx`, split-pane `ChallengeWorkspacePage.jsx`, and sandboxed-iframe `PlaygroundPage.jsx` (3 starter presets + live console)
- [x] Production build (`npm run build`) succeeded cleanly (`30.45 kB` CSS / `250.93 kB` JS, `3.99s`)
- [x] Vite proxy `curl` verified `/api/challenges`, `/api/challenges/fizzbuzz-sequence`, `/challenges`, and `/playground`

---

## Upcoming Phases
- **Phase 6:** XP ledger, streak & badge unlock verification
- **Phase 7:** Admin RBAC (`403` for students) & AI Tutor mock/adapter tests
- **Phase 8:** Full-stack QA, accessibility audit & viva demo walkthrough
