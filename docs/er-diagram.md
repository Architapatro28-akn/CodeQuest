# CodeQuest — Entity-Relationship (ER) Diagram & Normalization Notes

This document mirrors [001_initial_schema.sql](../database/migrations/001_initial_schema.sql) and is formatted for direct use in your final-year BSc CS report and viva presentation.

## ER Diagram

```mermaid
erDiagram
  users ||--o{ courses : "creates (optional)"
  users ||--o{ enrollments : enrolls
  courses ||--o{ enrollments : has
  courses ||--o{ modules : contains
  modules ||--o{ lessons : contains
  users ||--o{ lesson_progress : tracks
  lessons ||--o{ lesson_progress : completed_in
  lessons ||--o{ challenges : "links (optional)"
  users ||--o{ challenge_submissions : submits
  challenges ||--o{ challenge_submissions : receives
  users ||--o{ user_badges : earns
  badges ||--o{ user_badges : awarded_as
  users ||--o{ xp_transactions : logs
  users ||--o{ ai_tutor_logs : asks

  users {
    int id PK
    varchar username UK
    varchar email UK
    varchar password_hash
    enum role
    varchar full_name
    int total_xp
    int current_streak
    int longest_streak
    date last_activity_date
  }

  courses {
    int id PK
    varchar slug UK
    varchar title
    varchar topic
    enum difficulty
    decimal estimated_hours
    boolean is_published
    int created_by FK
  }

  modules {
    int id PK
    int course_id FK
    varchar title
    int sort_order
  }

  lessons {
    int id PK
    int module_id FK
    varchar title
    longtext content_md
    text starter_code
    int xp_reward
    int sort_order
    int estimated_minutes
  }

  enrollments {
    int id PK
    int user_id FK
    int course_id FK
    timestamp enrolled_at
    timestamp completed_at
  }

  lesson_progress {
    int id PK
    int user_id FK
    int lesson_id FK
    boolean is_completed
    timestamp completed_at
  }

  challenges {
    int id PK
    int lesson_id FK
    varchar slug UK
    varchar title
    varchar language
    enum difficulty
    json test_cases
    int xp_reward
    boolean is_published
  }

  challenge_submissions {
    int id PK
    int user_id FK
    int challenge_id FK
    longtext submitted_code
    enum status
    int tests_passed
    int tests_total
  }

  badges {
    int id PK
    varchar code UK
    varchar name
    enum criteria_type
    int criteria_value
  }

  user_badges {
    int id PK
    int user_id FK
    int badge_id FK
    timestamp earned_at
  }

  xp_transactions {
    int id PK
    int user_id FK
    int points
    enum source_type
    int source_id
    varchar description
    timestamp created_at
  }

  ai_tutor_logs {
    int id PK
    int user_id FK
    enum context_type
    int context_id
    text prompt
    text response
    varchar provider
  }
```

## Normalization Summary (3NF)
- **1NF (Atomic values):** Every column stores a single value (`test_cases` is intentionally stored as a validated MySQL `JSON` array because cases are always fetched and evaluated together with their parent challenge).
- **2NF (No partial dependencies):** All tables use a single-column surrogate primary key (`id`), while natural uniqueness rules (`(user_id, course_id)`, `(user_id, lesson_id)`, `(user_id, badge_id)`) are enforced with `UNIQUE` constraints.
- **3NF (No transitive dependencies):** Course metadata lives in `courses`, chapter metadata in `modules`, and lesson content in `lessons`. Only `users.total_xp` is intentionally denormalized as a read-optimization cache backed by the authoritative `xp_transactions` ledger.

## Key Integrity & Performance Choices
- **Preventing duplicate progress/XP:** `UNIQUE` constraints on `enrollments`, `lesson_progress`, and `user_badges`.
- **Clean deletes:** `ON DELETE CASCADE` on child tables (`modules`, `lessons`, `enrollments`, `lesson_progress`, `challenge_submissions`, `user_badges`, `xp_transactions`, `ai_tutor_logs`), and `ON DELETE SET NULL` on optional links (`courses.created_by`, `challenges.lesson_id`).
- **Query performance:** Indexes on `users(total_xp DESC)`, `courses(is_published, topic, difficulty)`, `challenges(is_published, difficulty, language)`, `challenge_submissions(user_id, challenge_id, status)`, and `xp_transactions(created_at)` / `(user_id, created_at)`.
