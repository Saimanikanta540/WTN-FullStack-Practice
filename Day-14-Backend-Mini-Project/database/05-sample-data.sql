-- Optional, isolated teaching installation only. No automatic execution.
START TRANSACTION;
INSERT INTO studentdb.students (student_name, department, email)
SELECT 'Day 14 Sample', 'CSE', 'day14-sample@example.test'
WHERE NOT EXISTS (SELECT 1 FROM studentdb.students WHERE email='day14-sample@example.test');
INSERT INTO coursedb.courses (course_name, course_code, description)
SELECT 'Day 14 Sample Course', 'D14SAMPLE', 'Example'
WHERE NOT EXISTS (SELECT 1 FROM coursedb.courses WHERE course_code='D14SAMPLE' OR course_name='Day 14 Sample Course');
SET @student = (SELECT student_id FROM studentdb.students WHERE email='day14-sample@example.test' AND student_name='Day 14 Sample');
SET @course = (SELECT course_id FROM coursedb.courses WHERE course_code='D14SAMPLE' AND course_name='Day 14 Sample Course');
INSERT INTO marksdb.marks(student_id,course_id,marks)
SELECT @student,@course,88 WHERE @student IS NOT NULL AND @course IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM marksdb.marks WHERE student_id=@student AND course_id=@course);
COMMIT;
