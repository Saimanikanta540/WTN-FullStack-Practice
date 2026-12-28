# Day-22 Full-Stack Architecture

## System Overview

```mermaid
flowchart LR
  Browser["React + Vite SPA\nhttp://localhost:5173"] -->|"native fetch + VITE_API_BASE_URL"| Gateway["API Gateway\n:18080 (override) / :8080"]
  Gateway -. discovery .-> Eureka["Discovery Server (Eureka)\n:8761"]
  Gateway -->|"/api/students/** StripPrefix=1"| Student["student-service\n:8081"]
  Gateway -->|"/api/courses/** StripPrefix=1"| Course["course-service\n:8082"]
  Gateway -->|"/api/marks/** StripPrefix=1"| Marks["marks-service\n:8083"]
  Student -.-> Eureka
  Course -.-> Eureka
  Marks -.-> Eureka
  Student -->|"Feign + Resilience4J"| Course
  Marks -->|"Feign"| Student
  Marks -->|"Feign"| Course
  Student --> SDB[("MySQL studentdb")]
  Course --> CDB[("MySQL coursedb")]
  Marks --> MDB[("MySQL marksdb")]
  Student -->|"after commit"| Kafka["Kafka KRaft :9092\nstudent-events"]
  Kafka -->|"marks-service-group"| Marks
```

## Frontend Component & Context Data Flow

```mermaid
flowchart TD
  App["App (BrowserRouter)"] --> Auth["AuthProvider (Simulated Demo Auth)"]
  App --> StudentsCtx["StudentProvider (GET / POST / PUT / DELETE)"]
  App --> CoursesCtx["CourseProvider (GET /courses)"]
  StudentsCtx --> StudentApi["studentApi.js"]
  CoursesCtx --> CourseApi["courseApi.js"]
  MarksPage["MarksPage"] --> MarksApi["marksApi.js"]
  StudentApi --> HttpClient["httpClient.js (fetch, AbortController, 204, ApiError)"]
  CourseApi --> HttpClient
  MarksApi --> HttpClient
  HttpClient --> GW["API Gateway /api"]
```

## Student Registration Sequence

```mermaid
sequenceDiagram
  actor User
  participant Form as StudentRegistrationPage
  participant Ctx as StudentProvider
  participant Api as httpClient.js
  participant GW as API Gateway
  participant Svc as student-service
  participant DB as MySQL studentdb
  participant K as Kafka student-events
  participant M as marks-service

  User->>Form: Submit studentName, department, email
  Form->>Form: Client validation (StudentRequest schema)
  Form->>Ctx: registerStudent(payload)
  Ctx->>Api: POST /api/students
  Api->>GW: HTTP POST JSON
  GW->>Svc: POST /students (StripPrefix=1)
  Svc->>DB: INSERT INTO students (auto-generated ID)
  DB-->>Svc: Committed row (studentId)
  Svc-->>K: Publish StudentRegisteredEvent (after commit)
  K-->>M: Consume into EventHistoryStore
  Svc-->>GW: 201 Created + Student JSON
  GW-->>Api: 201 Created
  Api-->>Form: Created Student record
  Form-->>User: Success banner + View Profile link
```

## Student Update & Deletion Sequences

```mermaid
sequenceDiagram
  actor User
  participant UI as StudentEditPage / ConfirmDialog
  participant Api as httpClient.js
  participant GW as API Gateway
  participant Svc as student-service
  participant DB as MySQL studentdb

  Note over User,DB: Update Flow
  User->>UI: Modify fields & Save Changes
  UI->>Api: PUT /api/students/{id}
  Api->>GW: HTTP PUT JSON
  GW->>Svc: PUT /students/{id}
  Svc->>DB: UPDATE students SET ... WHERE student_id = ?
  DB-->>Svc: Updated row
  Svc-->>UI: 200 OK + updated Student
  UI-->>User: Navigate to /students/{id} + Success banner

  Note over User,DB: Delete Flow
  User->>UI: Click Delete -> Confirm Delete
  UI->>Api: DELETE /api/students/{id}
  Api->>GW: HTTP DELETE
  GW->>Svc: DELETE /students/{id}
  Svc->>DB: DELETE FROM students WHERE student_id = ?
  DB-->>Svc: Deleted
  Svc-->>UI: 204 No Content (no JSON parse attempted)
  UI-->>User: Refresh list & navigate to /students
```

## Model Alignment Decision

Earlier frontend exercises (Days 18–21) used local-only fields (`rollNumber`, `gender`, and inline `marks`). Day-22 aligns the persisted forms strictly with the verified Spring Boot `StudentRequest` contract (`studentName`, `department`, `email`). Marks remain owned by `marks-service`, and the earlier educational forms remain isolated inside `/learning-lab`.
