# Exercise 3 — SQL Query Explanations & Microservice Boundary Notes

## Key Takeaways from Running AI-Generated SQL

1. **Syntax correctness ≠ semantic accuracy:** All 24 queries executed with zero SQL syntax errors (`100%`), yet **2 queries (`Q02`, `Q17`)** needed refinement after inspecting actual rows (`'Computer Science'` vs. `'CSE'`, and tie handling without `LIMIT 1`).
2. **Legacy vs. active schemas:** `studentdb` still holds legacy Day-03/06 tables (`courses`, `departments`, `marks`, `student_courses`). In particular, `studentdb.marks` uses column `score`, whereas active `marksdb.marks` uses column `marks`. Always inspect `information_schema.COLUMNS` before trusting AI-generated column names.
3. **Empty tables (`coursedb.courses`, `marksdb.marks`):** `AVG`/`MAX`/`MIN` return `NULL` (not `0`) when a table has zero rows — application code must handle `NULL` safely instead of blindly unboxing to primitive `double`.
4. **Constraint gap discovered (`Q23`):** `coursedb.courses` enforces uniqueness on `course_code` and `course_name`, and `marksdb.marks` enforces `CHECK (chk_marks_range)` — **but `studentdb.students` has no `UNIQUE` constraint on `email`**, leaving duplicate prevention solely in Java service code (see `CR-05` in Exercise 4).
5. **Index verification (`Q24`):** `EXPLAIN` confirmed `idx_marks_student_id` is actively chosen (`type=ref`, `key_len=8`) for `GET /marks/student/{studentId}`.
6. **Microservice database ownership warning:** `Q23` queries `information_schema` across three schemas strictly for **local diagnostic analysis**. Application code in `student-service`, `course-service`, and `marks-service` must **never** execute cross-schema SQL `JOIN`s at runtime; inter-service aggregation belongs in OpenFeign (`GET /marks/{id}/details`) or event-driven read models.
