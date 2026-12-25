-- MySQL 8, one-time migration. Review SHOW CREATE TABLE first.
-- Pause writers and take a backup. Run without --force. DDL auto-commits.
USE studentdb;
SHOW CREATE TABLE students;
SHOW TABLES;
SELECT COUNT(*) AS students_before FROM students;

-- Require a Day-02 students table and unused Day-03 table/column names.
-- Fail on conflicts instead of repurposing unrelated tables.
CREATE TABLE departments (
    department_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(255) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE addresses (
    address_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    street VARCHAR(255), city VARCHAR(255), state VARCHAR(255), pincode VARCHAR(255)
) ENGINE=InnoDB;
CREATE TABLE courses (
    course_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    course_name VARCHAR(255) NOT NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE student_courses (
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
) ENGINE=InnoDB;
ALTER TABLE students
    ADD COLUMN department_id BIGINT NULL,
    ADD COLUMN address_id BIGINT NULL UNIQUE,
    ADD FOREIGN KEY (department_id) REFERENCES departments(department_id),
    ADD FOREIGN KEY (address_id) REFERENCES addresses(address_id);

-- Run backfill.sql next.
