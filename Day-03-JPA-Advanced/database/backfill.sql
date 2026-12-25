-- Repeatable for new Day-02 rows. Never replace a populated link.
USE studentdb;
START TRANSACTION;
INSERT INTO departments (department_name)
SELECT DISTINCT TRIM(s.department)
FROM students s
WHERE s.department_id IS NULL AND TRIM(s.department) <> ''
  AND NOT EXISTS (
      SELECT 1 FROM departments d WHERE d.department_name = TRIM(s.department)
  );

UPDATE students s JOIN departments d ON d.department_name = TRIM(s.department)
SET s.department_id = d.department_id
WHERE s.student_id IS NOT NULL AND s.department_id IS NULL AND TRIM(s.department) <> '';
COMMIT;

SELECT COUNT(*) AS students_after FROM students;
-- Review unresolved names or Day-02 edits. Never resolve conflicts automatically.
SELECT s.student_id, s.department, d.department_name
FROM students s LEFT JOIN departments d ON d.department_id = s.department_id
WHERE TRIM(s.department) <> ''
  AND (d.department_id IS NULL OR TRIM(s.department) <> d.department_name);
