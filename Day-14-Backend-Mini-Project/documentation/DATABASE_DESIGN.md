# Database design

```mermaid
erDiagram
  STUDENTDB_STUDENTS {
    bigint student_id PK
    varchar student_name
    varchar department
    varchar email
    double marks
    bigint address_id FK
    bigint department_id FK
  }
  COURSEDB_COURSES {
    bigint course_id PK
    varchar course_name UK
    varchar course_code UK
    varchar description
  }
  MARKSDB_MARKS {
    bigint marks_id PK
    bigint student_id
    bigint course_id
    double marks
  }
  STUDENTDB_STUDENTS ||..o{ MARKSDB_MARKS : "logical student ID"
  COURSEDB_COURSES ||..o{ MARKSDB_MARKS : "logical course ID"
```

Dashed relationships represent application-level checks via Feign. The only physical foreign keys shown are legacy studentdb references to addresses and departments. Student maps just student_id, student_name, department and email. Legacy marks is untouched. Course-specific marks are doubles checked from 0 to 100 and indexed by student_id and course_id. A student/course pair can have multiple marks. Course name and code are unique. The case-insensitive student email lookup is application-only and cannot eliminate concurrent insert races.

Delete temporary marks first. Deleting a student or course cannot cascade across services. See [DDL and verification notes](../database/README.md).
