# CodeQuest Phase-by-Phase Testing Checklist

Every phase must pass its verification checks before moving forward.

---

## Phase 0 — Repository Foundation & Config
- [x] Local repository cloned from `Architapatro28-akn/CodeQuest`
- [x] Folder skeleton matches the approved blueprint (`client/`, `server/`, `database/`, `docs/`)
- [x] `.gitignore` excludes `node_modules`, `.env`, logs, and build artifacts (while allowing `.env.example`)
- [x] `server/.env.example` and `client/.env.example` contain only placeholder values (no real secrets)
- [x] `docker-compose.yml` validates cleanly with Docker Compose
- [ ] Initial commit created cleanly on `main` and pushed to GitHub

---

## Upcoming Phases
- **Phase 1:** MySQL schema migrations & sample seed verification
- **Phase 2:** Backend health & auth API tests
- **Phase 3:** Frontend build, auth flow & responsive layout checks
- **Phase 4:** Course enrollment & idempotent lesson completion tests
- **Phase 5:** Challenge submission & sandbox safety checks
- **Phase 6:** XP ledger, streak & badge unlock verification
- **Phase 7:** Admin RBAC (`403` for students) & AI Tutor mock/adapter tests
- **Phase 8:** Full-stack QA, accessibility audit & viva demo walkthrough
