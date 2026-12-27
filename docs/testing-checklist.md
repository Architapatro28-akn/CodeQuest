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

## Upcoming Phases
- **Phase 2:** Backend health & auth API tests
- **Phase 3:** Frontend build, auth flow & responsive layout checks
- **Phase 4:** Course enrollment & idempotent lesson completion tests
- **Phase 5:** Challenge submission & sandbox safety checks
- **Phase 6:** XP ledger, streak & badge unlock verification
- **Phase 7:** Admin RBAC (`403` for students) & AI Tutor mock/adapter tests
- **Phase 8:** Full-stack QA, accessibility audit & viva demo walkthrough
