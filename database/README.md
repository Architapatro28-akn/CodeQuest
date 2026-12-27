# CodeQuest Database (`database/`)

This folder holds version-controlled SQL scripts so anyone can recreate the CodeQuest MySQL 8 database cleanly.

## Structure
- `migrations/001_initial_schema.sql` — Creates all 12 normalized tables, foreign keys, unique constraints, and indexes.
- `seeds/001_sample_data.sql` — Populates 4 starter courses, 8 modules, 16 lessons, 6 JS coding challenges, and 8 achievement badges.

Both scripts are **idempotent** (safe to run multiple times without creating duplicate rows or errors).

## Running MySQL Locally

### Option A: Docker Compose (Recommended)
1. Start MySQL 8.0 from the repository root:
   ```bash
   docker compose up -d mysql
   ```
2. Wait until the container reports healthy (`docker ps`).
3. Run the schema migration:
   ```bash
   docker exec -i codequest-mysql mysql -ucodequest_user -pcodequest_dev_password codequest_db < database/migrations/001_initial_schema.sql
   ```
4. Load the sample seed data:
   ```bash
   docker exec -i codequest-mysql mysql -ucodequest_user -pcodequest_dev_password codequest_db < database/seeds/001_sample_data.sql
   ```

### Option B: Local MySQL Community Server / Workbench / XAMPP
1. Install MySQL 8.x on your computer.
2. Create the database and user:
   ```sql
   CREATE DATABASE codequest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'codequest_user'@'localhost' IDENTIFIED BY 'your_password_here';
   GRANT ALL PRIVILEGES ON codequest_db.* TO 'codequest_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. Run the SQL scripts in order:
   ```bash
   mysql -u codequest_user -p codequest_db < database/migrations/001_initial_schema.sql
   mysql -u codequest_user -p codequest_db < database/seeds/001_sample_data.sql
   ```
4. Put matching credentials in `server/.env`.

## Verifying the Database
```sql
SHOW TABLES;
SELECT COUNT(*) FROM courses;     -- expects 4
SELECT COUNT(*) FROM modules;     -- expects 8
SELECT COUNT(*) FROM lessons;     -- expects 16
SELECT COUNT(*) FROM challenges;  -- expects 6
SELECT COUNT(*) FROM badges;      -- expects 8
```

See [docs/er-diagram.md](../docs/er-diagram.md) for the full ER diagram and normalization notes.
