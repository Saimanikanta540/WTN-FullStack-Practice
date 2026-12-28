USE marksdb;
CREATE TABLE IF NOT EXISTS `marks` (
  `marks_id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `course_id` bigint NOT NULL,
  `marks` double NOT NULL,
  PRIMARY KEY (`marks_id`),
  KEY `idx_marks_student_id` (`student_id`),
  KEY `idx_marks_course_id` (`course_id`),
  CONSTRAINT `chk_marks_range` CHECK (((`marks` >= 0) and (`marks` <= 100)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
