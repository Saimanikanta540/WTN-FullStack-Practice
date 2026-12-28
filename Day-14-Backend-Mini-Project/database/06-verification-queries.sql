SELECT COUNT(*) AS student_count FROM studentdb.students;
SELECT COUNT(*) AS course_count FROM coursedb.courses;
SELECT COUNT(*) AS marks_count FROM marksdb.marks;
SELECT COUNT(*) AS invalid_marks FROM marksdb.marks WHERE marks NOT BETWEEN 0 AND 100;
SELECT COUNT(*) AS duplicate_emails FROM (SELECT LOWER(email) FROM studentdb.students WHERE email IS NOT NULL GROUP BY LOWER(email) HAVING COUNT(*) > 1) d;
