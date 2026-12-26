-- Day-13 Exercise 3: Verified & Corrected SQL Queries
-- Corrections applied after executing GENERATED_QUERIES.sql against live MySQL 8.0:
--   1. Q02: Replaced assumed 'CSE' with actual stored value 'Computer Science'.
--   2. Q17: Replaced non-deterministic LIMIT 1 with HAVING COUNT(*) = MAX(...) so ties are preserved.
--   3. Added Q25: Optional diagnostic check noting legacy studentdb.marks vs marksdb.marks separation.

-- Corrected Q02: Retrieve students by actual stored department name
SELECT student_id, student_name, department
FROM studentdb.students
WHERE department = 'Computer Science'
ORDER BY student_id;

-- Corrected Q17: Students in the largest non-NULL department(s) (handles ties deterministically)
SELECT student_id, student_name, department
FROM studentdb.students
WHERE department IN (
    SELECT department
    FROM studentdb.students
    WHERE department IS NOT NULL
    GROUP BY department
    HAVING COUNT(*) = (
        SELECT MAX(dept_cnt)
        FROM (
            SELECT COUNT(*) AS dept_cnt
            FROM studentdb.students
            WHERE department IS NOT NULL
            GROUP BY department
        ) counts
    )
)
ORDER BY department, student_id;

-- Q25 (Diagnostic ONLY — violates runtime DB ownership if used in microservice code):
-- Compare row counts across legacy studentdb tables and active microservice tables.
SELECT 'studentdb.students' AS table_name, COUNT(*) AS row_count FROM studentdb.students
UNION ALL SELECT 'coursedb.courses', COUNT(*) FROM coursedb.courses
UNION ALL SELECT 'marksdb.marks', COUNT(*) FROM marksdb.marks
UNION ALL SELECT 'studentdb.courses (legacy)', COUNT(*) FROM studentdb.courses
UNION ALL SELECT 'studentdb.marks (legacy)', COUNT(*) FROM studentdb.marks;
