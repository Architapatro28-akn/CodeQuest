# CodeQuest

> **Learn. Play. Code. Level Up!**

CodeQuest is an interactive, responsive coding education platform built as a final-year BSc Computer Science project. It combines structured programming courses, hands-on coding challenges, a safe in-browser playground, gamification (XP, streaks, badges, leaderboards), and an optional AI tutor adapter.

---

## Tech Stack

- **Frontend:** React (JavaScript) + Vite + Vanilla CSS (mobile-first responsive)
- **Backend:** Node.js + Express REST API
- **Database:** MySQL 8.x (`mysql2/promise`)
- **Security:** `bcryptjs`, `jsonwebtoken` (JWT), `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **Version Control:** Git & GitHub

---

## Project Structure

```text
CodeQuest/
├── client/      # React + Vite frontend & CSS design system
├── server/      # Node.js + Express layered REST API
├── database/    # MySQL migrations (schema) & seed data
├── docs/        # ER diagram, API docs, testing checklist
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Updated Each Phase)

### Prerequisites
- Node.js 20+ (currently built with Node.js `v22`)
- npm 10+
- MySQL 8.x (either via **Docker** or a local MySQL Community Server / XAMPP installation)

### Environment Setup
1. Copy the template environment files:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
2. Update `server/.env` with your local MySQL credentials and a strong random `JWT_SECRET`.
3. Never commit `.env` files to GitHub.

### Start MySQL (Docker Option)
```bash
docker compose up -d mysql
```
To use a local MySQL server instead, see [database/README.md](database/README.md).

---

## Development Roadmap

- [x] **Phase 0:** Repository foundation, folder structure, `.gitignore`, `.env.example`, Docker Compose
- [ ] **Phase 1:** MySQL schema migrations & sample seed data
- [ ] **Phase 2:** Backend core & JWT authentication API
- [ ] **Phase 3:** Frontend shell, CSS design system & Auth UI
- [ ] **Phase 4:** Courses, modules, lessons & progress tracking
- [ ] **Phase 5:** Interactive coding challenges & in-browser playground
- [ ] **Phase 6:** Gamification (XP ledger, streaks, badges, leaderboard) & dashboard
- [ ] **Phase 7:** Admin panel & pluggable AI Tutor service
- [ ] **Phase 8:** Responsive QA, automated test suite, docs & viva demo prep

See [docs/testing-checklist.md](docs/testing-checklist.md) for the test gate results of each completed phase.

---

## Git Workflow

- `main` holds verified, phase-complete code.
- Each phase from Phase 1 onward is developed on a dedicated branch (e.g., `phase-1-database`), tested, and merged cleanly once approved.
