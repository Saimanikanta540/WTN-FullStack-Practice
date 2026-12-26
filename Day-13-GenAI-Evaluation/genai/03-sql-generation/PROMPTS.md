# Exercise 3 — AI Prompts for SQL Query Generation

**AI Tool Used:** Antigravity / Codex-style in-session AI assistant.  
**Data Hygiene:** Only schema metadata (`information_schema`) was shared; no credentials or real student personal data were sent externally.

## Actual Schema Inspected (Read-Only)
- **`studentdb.students`** (12 rows): `student_id` (PK), `student_name`, `department`, `email` *(no UNIQUE constraint!)*, legacy columns `marks`, `address_id` (FK+UK), `department_id` (FK).
- **`studentdb` legacy tables:** `addresses` (4), `courses` (4), `departments` (4), `marks` (0), `student_courses` (6).
- **`coursedb.courses`** (0 rows): `course_id` (PK), `course_name` (UK `uk_courses_course_name`), `course_code` (UK `uk_courses_course_code`), `description`.
- **`marksdb.marks`** (0 rows): `marks_id` (PK), `student_id` (MUL `idx_marks_student_id`), `course_id` (MUL `idx_marks_course_id`), `marks` (double, `CHECK chk_marks_range`).

## Prompt 1 — Generate 24 Read-Only SQL Queries
> Using the exact inspected schemas of `studentdb`, `coursedb`, and `marksdb`, generate 24 meaningful read-only SQL queries covering Basic SQL (select, filter, search, sort), Aggregate SQL (count, group by, avg/min/max/sum), Advanced SQL (`GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, subqueries, `CASE`, duplicate detection, `NULL` handling, boundary filtering), and Database Analysis (duplicate emails, invalid marks, constraints, indexes, and `EXPLAIN`). Do NOT use `DROP`, `TRUNCATE`, or `DELETE`. Clearly flag any cross-schema diagnostic query as violating runtime microservice database ownership.

## Prompt 2 — Audit AI-Generated Column Names
> Check every query against the inspected `information_schema.COLUMNS` output. Note specifically that `marksdb.marks` uses column `marks` (NOT `score`), whereas legacy `studentdb.marks` uses `score`. Confirm no nonexistent `created_at` or `enrollment` tables are assumed.
