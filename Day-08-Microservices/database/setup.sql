-- Day 08: Microservices Database Setup (Safe & Additive)
-- Reuses existing studentdb WITHOUT altering, dropping, or truncating any existing tables/columns.
-- Creates coursedb and marksdb only if they do not already exist.

CREATE DATABASE IF NOT EXISTS coursedb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS marksdb
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coursedb.courses (
  course_id BIGINT NOT NULL AUTO_INCREMENT,
  course_name VARCHAR(150) NOT NULL,
  course_code VARCHAR(32) NOT NULL,
  description VARCHAR(500) NULL,
  PRIMARY KEY (course_id),
  UNIQUE KEY uk_courses_course_name (course_name),
  UNIQUE KEY uk_courses_course_code (course_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marksdb.marks (
  marks_id BIGINT NOT NULL AUTO_INCREMENT,
  student_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  marks DOUBLE NOT NULL,
  PRIMARY KEY (marks_id),
  KEY idx_marks_student_id (student_id),
  KEY idx_marks_course_id (course_id),
  CONSTRAINT chk_marks_range CHECK (marks >= 0 AND marks <= 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note: studentdb is reused as-is. Existing tables (students, addresses, departments,
-- courses, student_courses, marks) and legacy columns remain untouched.
-- No cross-database foreign keys are created between studentdb, coursedb, and marksdb.
