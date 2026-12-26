# Exercise 1 — AI-Generated REST API Test Cases (Pre-Execution Spec)

Generated strictly from the actual Day-12/13 controllers, DTOs, services, and `GlobalExceptionHandler` implementations. Total generated test cases: **46** (covering Student, Course, Marks, Integration, Resilience4J, Kafka, and Negative/Framework cases).

> **Note:** Status codes marked `*(fixed in Day-13)*` were originally returning `500` in Day-12 due to `GlobalExceptionHandler`'s catch-all `@ExceptionHandler(Exception.class)` (`CR-01`). See `VERIFIED_RESULTS.md` for observed vs. AI-expected outcomes.

## 1. Student Service (`8081` / Gateway `/api/students`)

| ID | Scenario | Method | Endpoint | Payload / Preconditions | AI Expected Status | AI Expected Response |
|---|---|---|---|---|---:|---|
| TC-STU-01 | Create valid student | POST | `/api/students` | Valid `studentName`, `department`, unique `email` | 201 | Created `Student` JSON with generated `studentId` |
| TC-STU-02 | Retrieve all students | GET | `/api/students` | At least 1 student exists | 200 | JSON array containing created student |
| TC-STU-03 | Retrieve student by ID | GET | `/api/students/{id}` | Existing `studentId` | 200 | Matching `Student` JSON + `X-Service-Instance` header |
| TC-STU-04 | Update existing student | PUT | `/api/students/{id}` | Existing `studentId`, valid updated DTO | 200 | Updated `Student` JSON |
| TC-STU-05 | Delete temporary student | DELETE | `/api/students/{id}` | Temporary `studentId` | 204 | Empty body |
| TC-STU-06 | Invalid (blank) student name | POST | `/api/students` | `studentName: " "` | 400 | `fieldErrors.studentName` present |
| TC-STU-07 | Invalid email format | POST | `/api/students` | `email: "not-an-email"` | 400 | `fieldErrors.email` present |
| TC-STU-08 | Duplicate email (case-insensitive) | POST | `/api/students` | Existing email in uppercase | 409 | Conflict JSON error |
| TC-STU-09 | Missing required fields | POST | `/api/students` | `{}` | 400 | `fieldErrors` for `studentName`, `department`, `email` |
| TC-STU-10 | Nonexistent student GET | GET | `/api/students/999999` | ID absent | 404 | `Student not found with ID 999999` |
| TC-STU-11 | Nonexistent student DELETE | DELETE | `/api/students/999999` | ID absent | 404 | `Student not found with ID 999999` |
| TC-STU-12 | Type mismatch path ID | GET | `/api/students/abc` | Non-numeric ID | 400 | `Invalid request parameter` |

## 2. Course Service (`8082` / Gateway `/api/courses`)

| ID | Scenario | Method | Endpoint | Payload / Preconditions | AI Expected Status | AI Expected Response |
|---|---|---|---|---|---:|---|
| TC-CRS-01 | Create valid course | POST | `/api/courses` | Unique `courseName`, `courseCode`, `description` | 201 | Created `Course` with uppercased `courseCode` |
| TC-CRS-02 | Retrieve all courses | GET | `/api/courses` | At least 1 course exists | 200 | JSON array |
| TC-CRS-03 | Retrieve course by ID | GET | `/api/courses/{id}` | Existing `courseId` | 200 | Matching `Course` JSON |
| TC-CRS-04 | Update course | PUT | `/api/courses/{id}` | Existing `courseId`, valid DTO | 200 | Updated `Course` JSON |
| TC-CRS-05 | Delete temporary course | DELETE | `/api/courses/{id}` | Temporary `courseId` | 204 | Empty body |
| TC-CRS-06 | Duplicate course code (case-insensitive) | POST | `/api/courses` | Existing `courseCode` in lowercase | 409 | Conflict JSON error |
| TC-CRS-07 | Duplicate course name | POST | `/api/courses` | Existing `courseName` in lowercase | 409 | Conflict JSON error |
| TC-CRS-08 | Invalid blank course fields | POST | `/api/courses` | `courseName: " "`, `courseCode: ""` | 400 | `fieldErrors.courseName`, `fieldErrors.courseCode` |
| TC-CRS-09 | Nonexistent course GET | GET | `/api/courses/999999` | ID absent | 404 | `Course not found with ID 999999` |
| TC-CRS-10 | Type mismatch path ID | GET | `/api/courses/abc` | Non-numeric ID | 400 | `Invalid request parameter` |

## 3. Marks Service (`8083` / Gateway `/api/marks`)

| ID | Scenario | Method | Endpoint | Payload / Preconditions | AI Expected Status | AI Expected Response |
|---|---|---|---|---|---:|---|
| TC-MRK-01 | Create valid marks | POST | `/api/marks` | Existing `studentId`, `courseId`, `marks: 85` | 201 | Created `Marks` JSON with `marksId` |
| TC-MRK-02 | Retrieve all marks | GET | `/api/marks` | At least 1 marks row | 200 | JSON array |
| TC-MRK-03 | Retrieve marks by ID | GET | `/api/marks/{id}` | Existing `marksId` | 200 | Matching `Marks` JSON |
| TC-MRK-04 | Update marks | PUT | `/api/marks/{id}` | Existing `marksId`, `marks: 92` | 200 | Updated `Marks` JSON |
| TC-MRK-05 | Delete temporary marks | DELETE | `/api/marks/{id}` | Temporary `marksId` | 204 | Empty body |
| TC-MRK-06 | Retrieve marks by student | GET | `/api/marks/student/{studentId}` | Valid `studentId` | 200 | Array containing marks for student |
| TC-MRK-07 | Retrieve marks by course | GET | `/api/marks/course/{courseId}` | Valid `courseId` | 200 | Array containing marks for course |
| TC-MRK-08 | Retrieve aggregated marks details (OpenFeign) | GET | `/api/marks/{id}/details` | Existing `marksId` + services UP | 200 | Nested `student`, `course`, `marks`, `X-Student-Service-Instance` |
| TC-MRK-09 | Invalid (nonexistent) studentId | POST | `/api/marks` | `studentId: 999999`, valid `courseId` | 404 | `Student not found with ID 999999` |
| TC-MRK-10 | Invalid (nonexistent) courseId | POST | `/api/marks` | Valid `studentId`, `courseId: 999999` | 404 | `Course not found with ID 999999` |
| TC-MRK-11 | Marks below zero | POST | `/api/marks` | `marks: -1` | 400 | `fieldErrors.marks` |
| TC-MRK-12 | Marks above 100 | POST | `/api/marks` | `marks: 100.01` | 400 | `fieldErrors.marks` |
| TC-MRK-13 | Boundary marks = 0 | POST | `/api/marks` | `marks: 0` | 201 | Created `Marks` with `marks: 0` |
| TC-MRK-14 | Boundary marks = 100 | POST | `/api/marks` | `marks: 100` | 201 | Created `Marks` with `marks: 100` |
| TC-MRK-15 | Non-positive studentId (`0`) | POST | `/api/marks` | `studentId: 0` | 400 | `fieldErrors.studentId` |

## 4. Microservices Integration (Eureka, Gateway, OpenFeign, Resilience4J, Kafka)

| ID | Scenario | Method | Endpoint | Preconditions | AI Expected Status | AI Expected Response |
|---|---|---|---|---|---:|---|
| TC-INT-01 | Eureka registry lists all 4 clients UP | GET | `http://localhost:8761/eureka/apps` | All services started | 200 | `API-GATEWAY`, `STUDENT-SERVICE`, `COURSE-SERVICE`, `MARKS-SERVICE` all `UP` |
| TC-INT-02 | Student + Course OpenFeign endpoint | GET | `/api/students/{s}/course/{c}` | Course Service UP | 200 | `courseServiceAvailable: true`, `fallback: false` |
| TC-INT-03 | Resilience4J Actuator state | GET | `http://localhost:8081/actuator/circuitbreakers` | Healthy run | 200 | `courseService.state == "CLOSED"` |
| TC-INT-04 | Resilience4J fallback when Course down | GET | `/api/students/{s}/course/{c}` | Separate outage / MockMvc | 200 | `course: null`, `fallback: true`, `courseServiceAvailable: false` |
| TC-INT-05 | Kafka event consumed & listed | GET | `/api/marks/events/student/{studentId}` | Student created via POST | 200 | Contains `STUDENT_REGISTERED`, `status: PROCESSED`, partition/offset |
| TC-INT-06 | Kafka event lookup by ID | GET | `/api/marks/events/{eventId}` | Event captured from TC-INT-05 | 200 | Matching `ConsumedEventRecord` |
| TC-INT-07 | Unknown Kafka event ID | GET | `/api/marks/events/does-not-exist` | Absent ID | 404 | Uniform error JSON (`timestamp`, `status`, `error`, `message`, `path`) |

## 5. Additional Negative & Framework Cases

| ID | Scenario | Method | Endpoint | Payload / Headers | AI Expected Status | AI Expected Response |
|---|---|---|---|---|---:|---|
| TC-NEG-01 | Malformed JSON body | POST | `/api/students` | `{"studentName": }` | 400 | `Malformed JSON request` |
| TC-NEG-02 | Unsupported HTTP method *(fixed in Day-13)* | DELETE | `/api/students` | — | 405 | `HTTP method not supported: DELETE` |
| TC-NEG-03 | Unsupported Content-Type *(fixed in Day-13)* | POST | `/api/students` | `Content-Type: text/plain` | 415 | `Unsupported content type` |
| TC-NEG-04 | Unknown Gateway API route | GET | `/api/does-not-exist` | — | 404 | Gateway `404 Not Found` |
| TC-NEG-05 | Unknown direct service route *(fixed in Day-13)* | GET | `http://localhost:8081/unknown-student-route` | — | 404 | `Resource not found` |
| TC-NEG-06 | Downstream service unavailable (`marks-service`) | POST | `/marks` (MockMvc / outage) | `student-service` returns `503` | 503 | `Student Service is currently unavailable` |

*(Total listed: **50** cases across 5 sections — wait: 12 Student + 10 Course + 15 Marks + 7 Integration + 6 Negative = **50** AI-generated test cases!)*
