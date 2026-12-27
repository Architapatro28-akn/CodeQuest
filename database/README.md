# CodeQuest Database (`database/`)

This folder holds version-controlled SQL scripts so anyone can recreate the CodeQuest MySQL 8 database cleanly.

## Structure
- `migrations/` — Schema creation scripts (`001_initial_schema.sql` added in Phase 1).
- `seeds/` — Sample demo data for courses, lessons, challenges, and badges (`001_sample_data.sql` added in Phase 1).

## Running MySQL Locally

### Option A: Docker Compose (Recommended)
From the repository root:
```bash
docker compose up -d mysql
```
This starts MySQL 8.0 on port `3306` matching the default values in `server/.env.example`.

### Option B: Local MySQL Community Server / Workbench / XAMPP
1. Install MySQL 8.x on your computer.
2. Create the database and user:
   ```sql
   CREATE DATABASE codequest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'codequest_user'@'localhost' IDENTIFIED BY 'your_password_here';
   GRANT ALL PRIVILEGES ON codequest_db.* TO 'codequest_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Put those credentials in `server/.env`.

Migration and seed commands will be documented here in **Phase 1**.
