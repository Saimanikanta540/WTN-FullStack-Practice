USE studentdb;
-- 1. Inspect generated tables
SHOW TABLES;

-- Expected tables:
--   students
--   addresses
--   departments
--   courses
--   student_courses

-- 2. Inspect table structures and foreign keys
DESCRIBE addresses;
DESCRIBE departments;
DESCRIBE courses;
DESCRIBE students;
DESCRIBE student_courses;

-- 3. View raw table data
SELECT * FROM departments;
SELECT * FROM courses;
SELECT * FROM addresses;
SELECT * FROM students;
SELECT * FROM student_courses;

-- 4. Verify One-to-One relationship: Student and Address
SELECT
    s.student_id,
    s.student_name,
    a.address_id,
    a.street,
    a.city,
    a.state,
    a.pincode
FROM students s
LEFT JOIN addresses a ON s.address_id = a.address_id
ORDER BY s.student_id;

-- 5. Verify One-to-Many / Many-to-One relationship: Department and Students
SELECT
    d.department_id,
    d.department_name,
    s.student_id,
    s.student_name,
    s.marks
FROM departments d
LEFT JOIN students s ON d.department_id = s.department_id
ORDER BY d.department_name, s.student_name;

-- 6. Verify Many-to-Many relationship: Students and Courses (via student_courses)
SELECT
    s.student_id,
    s.student_name,
    c.course_id,
    c.course_name
FROM students s
INNER JOIN student_courses sc ON s.student_id = sc.student_id
INNER JOIN courses c ON sc.course_id = c.course_id
ORDER BY s.student_name, c.course_name;

-- 7. SQL equivalents of custom JPQL queries
-- 7a. Students with marks >= 80 (GET /students/jpql/marks?minMarks=80)
SELECT *
FROM students
WHERE marks >= 80
ORDER BY marks DESC;

-- 7b. Students in Computer Science with marks > 80
-- (GET /students/jpql/department?department=Computer Science&minMarks=80)
SELECT s.student_id, s.student_name, d.department_name, s.marks
FROM students s
INNER JOIN departments d ON s.department_id = d.department_id
WHERE d.department_name = 'Computer Science'
  AND s.marks > 80
ORDER BY s.marks DESC;

-- 7c. Students enrolled in Java course
-- (GET /students/jpql/course?courseName=Java)
SELECT DISTINCT s.student_id, s.student_name, c.course_name, s.marks
FROM students s
INNER JOIN student_courses sc ON s.student_id = sc.student_id
INNER JOIN courses c ON sc.course_id = c.course_id
WHERE c.course_name = 'Java'
ORDER BY s.student_name;

-- 8. Verify pagination and sorting SQL equivalent (page=0, size=5, marks DESC)
SELECT student_id, student_name, email, marks
FROM students
ORDER BY marks DESC, student_id
LIMIT 5 OFFSET 0;
