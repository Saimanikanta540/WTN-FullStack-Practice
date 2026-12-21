# Day 02 - Spring Data JPA and Database Connectivity

## Objective

Extend the Day 01 Spring REST project with Spring Data JPA and persist students in MySQL instead of in-memory storage.

## Lab exercise requirements

- Connect Spring Boot to MySQL.
- Map `Student` as a JPA entity.
- Use `JpaRepository` and a service/controller separation.
- Demonstrate save, find-all, find-by-id and delete operations.
- Implement department, name and marks derived query methods.
- Verify data in MySQL Workbench.

## Technologies used

- Java 21
- Spring Boot 4.2.1
- Spring Web MVC
- Spring Data JPA
- MySQL Connector/J
- MySQL
- Maven Wrapper

## Project structure

```text
Day-02-Spring-Data-JPA/
├── src/main/java/com/wtn/student_managment/
│   ├── controller/
│   ├── model/
│   ├── repository/
│   ├── service/
│   └── StudentManagmentApplication.java
├── src/main/resources/application.properties
├── database/studentdb.sql
├── postman/Day-02-Spring-Data-JPA.postman_collection.json
├── screenshots/
└── pom.xml
```

## Database setup

1. Start MySQL.
2. Run `database/studentdb.sql` in MySQL Workbench, or run `CREATE DATABASE studentdb;`.
3. Do not manually create the `students` table; Hibernate creates and updates it using `ddl-auto=update`.
4. Never place a database password in source control.

### PowerShell environment variables

Set credentials for the current PowerShell session:

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
```

Close and restart the application after changing environment variables in the terminal. Use the password for your local MySQL installation.

## Application execution

```powershell
cd D:\WTN-FullStack-Practice\Day-02-Spring-Data-JPA
.\mvnw.cmd spring-boot:run
```

The application runs at `http://localhost:8080`.

## REST API endpoints

| Method | Endpoint | Success |
|---|---|---|
| GET | `/students` | 200 |
| GET | `/students/{id}` | 200 |
| POST | `/students` | 201 |
| PUT | `/students/{id}` | 200 |
| DELETE | `/students/{id}` | 204 |
| GET | `/students/department/{department}` | 200 |
| GET | `/students/name/{name}` | 200 |
| GET | `/students/marks/{marks}` | 200 |

Missing records return 404. Custom queries return `[]` when no records match.

## Sample request

POST `/students`

```json
{
  "studentName": "Sai Manikanta",
  "department": "Computer Science",
  "email": "saimanikanta@example.com",
  "marks": 85.5
}
```

Sample 201 response:

```json
{
  "studentId": 1,
  "studentName": "Sai Manikanta",
  "department": "Computer Science",
  "email": "saimanikanta@example.com",
  "marks": 85.5
}
```

Do not send `studentId` for POST; MySQL identity generation creates it.

## JPA annotations

- `@Entity` marks the class as a JPA entity.
- `@Table(name = "students")` maps it to the `students` table.
- `@Id` identifies the primary key.
- `@GeneratedValue(strategy = GenerationType.IDENTITY)` asks MySQL to generate primary keys.

## Derived query methods

- `findByDepartment(String department)` generates a query matching the department column.
- `findByStudentName(String studentName)` generates a query matching the student name column.
- `findByMarksGreaterThan(Double marks)` generates a query for marks strictly greater than the supplied value.

## MySQL Workbench verification

```sql
CREATE DATABASE IF NOT EXISTS studentdb;
USE studentdb;

SELECT * FROM students;
SELECT * FROM students WHERE department = 'Computer Science';
SELECT * FROM students WHERE student_name = 'Sai Manikanta';
SELECT * FROM students WHERE marks > 80;
```

## Postman

Import `postman/Day-02-Spring-Data-JPA.postman_collection.json`. Set `baseUrl` if needed. Run a create request; its test script stores the returned `studentId` in the collection variable.

## Manual testing checklist

- [ ] Database and application start successfully.
- [ ] POST creates at least three students.
- [ ] GET all returns created students.
- [ ] GET by ID returns a student.
- [ ] PUT updates fields and preserves the ID.
- [ ] DELETE removes a student and subsequent GET returns 404.
- [ ] Department query returns matching records.
- [ ] Name query returns matching records.
- [ ] Marks query returns records above the threshold.
- [ ] Records remain after restarting the application.

## Screenshots

Capture application startup, database table/records, and representative Postman requests in `screenshots/`.

## Learning outcomes

The exercise demonstrates Spring Data JPA repository operations, derived queries, MySQL persistence, constructor injection and REST API integration.
