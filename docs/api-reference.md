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

## Demo Accounts (Local Dev Only)
Run `npm run seed:users` inside `server/` to create idempotent local demo accounts (`admin@codequest.dev`, `aarav@codequest.dev`, `diya@codequest.dev`). Default local password: `DEMO_USER_PASSWORD` env var (or `CodeQuest@2026` in dev).
