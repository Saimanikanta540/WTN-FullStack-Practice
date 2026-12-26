-- Day-13 Exercise 3: AI-Generated Read-Only SQL Suite (24 Queries)
-- Schemas inspected on MySQL 8.0 (localhost:3306): studentdb, coursedb, marksdb
-- Safety: READ-ONLY queries only (no DROP, TRUNCATE, INSERT, UPDATE, DELETE).
-- Privacy: PII columns (email) masked in saved output logs.

-- ================= BASIC SQL (Q01 - Q07) =================
-- Q01: Retrieve all students (non-PII projection)
SELECT student_id, student_name, department FROM studentdb.students ORDER BY student_id;

-- Q02: Retrieve students by department ('CSE')
SELECT student_id, student_name, department FROM studentdb.students WHERE department = 'CSE' ORDER BY student_id;

-- Q03: Retrieve student by ID (first existing ID via subquery to stay dynamic)
SELECT student_id, student_name, department FROM studentdb.students WHERE student_id = (SELECT MIN(student_id) FROM studentdb.students);

-- Q04: Search students by partial name (case-insensitive under default collation)
SELECT student_id, student_name, department FROM studentdb.students WHERE student_name LIKE '%a%' ORDER BY student_name;

-- Q05: Sort students alphabetically by name
SELECT student_id, student_name, department FROM studentdb.students ORDER BY student_name ASC, student_id ASC;

-- Q06: Retrieve course information from coursedb
SELECT course_id, course_name, course_code, description FROM coursedb.courses ORDER BY course_id;

-- Q07: Retrieve marks information from marksdb
SELECT marks_id, student_id, course_id, marks FROM marksdb.marks ORDER BY marks_id;

-- ================= AGGREGATE SQL (Q08 - Q14) =================
-- Q08: Count total students
SELECT COUNT(*) AS total_students FROM studentdb.students;

-- Q09: Count students by department (handle NULL department cleanly)
SELECT COALESCE(department, 'UNASSIGNED') AS department, COUNT(*) AS student_count
FROM studentdb.students
GROUP BY COALESCE(department, 'UNASSIGNED')
ORDER BY student_count DESC, department ASC;

-- Q10: Calculate average marks in marksdb
SELECT ROUND(AVG(marks), 2) AS avg_marks FROM marksdb.marks;

-- Q11: Find highest marks in marksdb
SELECT MAX(marks) AS highest_marks FROM marksdb.marks;

-- Q12: Find lowest marks in marksdb
SELECT MIN(marks) AS lowest_marks FROM marksdb.marks;

-- Q13: Calculate total marks by student in marksdb
SELECT student_id, COUNT(*) AS records_count, ROUND(SUM(marks), 2) AS total_marks
FROM marksdb.marks
GROUP BY student_id
ORDER BY total_marks DESC;

-- Q14: Count courses in coursedb
SELECT COUNT(*) AS total_courses FROM coursedb.courses;

-- ================= ADVANCED SQL (Q15 - Q20) =================
-- Q15: Departments with more than 1 student (GROUP BY + HAVING)
SELECT COALESCE(department, 'UNASSIGNED') AS department, COUNT(*) AS cnt
FROM studentdb.students
GROUP BY COALESCE(department, 'UNASSIGNED')
HAVING COUNT(*) > 1
ORDER BY cnt DESC;

-- Q16: Top 5 students ordered alphabetically (ORDER BY + LIMIT)
SELECT student_id, student_name, department
FROM studentdb.students
ORDER BY student_name ASC
LIMIT 5;

-- Q17: Subquery — students in the largest department
SELECT student_id, student_name, department
FROM studentdb.students
WHERE department = (
    SELECT department
    FROM studentdb.students
    WHERE department IS NOT NULL
    GROUP BY department
    ORDER BY COUNT(*) DESC
    LIMIT 1
);

-- Q18: CASE expression — classify marks into grade bands (marksdb)
SELECT marks_id, student_id, marks,
       CASE
           WHEN marks >= 90 THEN 'A+'
           WHEN marks >= 75 THEN 'A'
           WHEN marks >= 60 THEN 'B'
           WHEN marks >= 40 THEN 'C'
           ELSE 'F'
       END AS grade_band
FROM marksdb.marks;

-- Q19: NULL handling — inspect students missing department or email
SELECT student_id, student_name,
       CASE WHEN department IS NULL OR TRIM(department) = '' THEN 'MISSING' ELSE 'PRESENT' END AS department_status,
       CASE WHEN email IS NULL OR TRIM(email) = '' THEN 'MISSING' ELSE 'PRESENT' END AS email_status
FROM studentdb.students
ORDER BY student_id;

-- Q20: Boundary-value filtering (0 or 100 marks)
SELECT marks_id, student_id, course_id, marks
FROM marksdb.marks
WHERE marks = 0 OR marks = 100;

-- ================= DATABASE ANALYSIS & DIAGNOSTICS (Q21 - Q24) =================
-- Q21: Detect duplicate student emails (case-insensitive; email value NOT printed)
SELECT COUNT(*) AS duplicate_email_groups
FROM (
    SELECT LOWER(TRIM(email)) AS normalized_email
    FROM studentdb.students
    WHERE email IS NOT NULL
    GROUP BY LOWER(TRIM(email))
    HAVING COUNT(*) > 1
) d;

-- Q22: Identify any invalid marks outside [0, 100] (defense-in-depth audit)
SELECT marks_id, student_id, course_id, marks
FROM marksdb.marks
WHERE marks < 0 OR marks > 100 OR marks IS NULL;

-- Q23: Inspect constraints & indexes across all three microservice databases
SELECT TABLE_SCHEMA, TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA IN ('studentdb', 'coursedb', 'marksdb')
ORDER BY TABLE_SCHEMA, TABLE_NAME, CONSTRAINT_NAME;

-- Q24: EXPLAIN query plan on indexed column marksdb.marks.student_id
EXPLAIN SELECT marks_id, student_id, course_id, marks FROM marksdb.marks WHERE student_id = 1;
