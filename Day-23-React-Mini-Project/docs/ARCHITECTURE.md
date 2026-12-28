# EduManage (Day 23) — Architecture Documentation

## Full-Stack Microservices Architecture

```mermaid
flowchart LR
  User["Browser User"] --> SPA["EduManage React SPA\nhttp://localhost:5173"]
  SPA -->|"native fetch + VITE_API_BASE_URL"| GW["Spring Cloud API Gateway\n:18080 (override) / :8080"]
  GW -. discovery .-> Eureka["Eureka Discovery Server\n:8761"]
  GW -->|"/api/students/**"| S["student-service :8081"]
  GW -->|"/api/courses/**"| C["course-service :8082"]
  GW -->|"/api/marks/**"| M["marks-service :8083"]
  S -.-> Eureka
  C -.-> Eureka
  M -.-> Eureka
  S -->|"OpenFeign + Resilience4J"| C
  M -->|"OpenFeign"| S
  M -->|"OpenFeign"| C
  S --> SDB[("MySQL studentdb")]
  C --> CDB[("MySQL coursedb")]
  M --> MDB[("MySQL marksdb")]
  S -->|"after commit"| Kafka["Kafka KRaft :9092\nstudent-events"]
  Kafka -->|"marks-service-group"| M
```

## Frontend Component & Layout Hierarchy

```mermaid
flowchart TD
  App["App (BrowserRouter)"] --> Sidebar["Sidebar (collapsible mobile drawer)"]
  App --> MainCol["Main Column"]
  MainCol --> Header["Topbar Header (mobile toggle + user pill)"]
  MainCol --> Content["Routes Content Area"]
  MainCol --> Footer["Footer"]
  Content --> Home["/ → HomePage (KPIs, Quick Actions, Connectivity)"]
  Content --> Guard["/students → ProtectedRoute → StudentLayout (Outlet)"]
  Guard --> Dir["index → StudentDirectoryPage"]
  Guard --> Reg["register → StudentRegistrationPage"]
  Guard --> Sum["summary → StudentSummaryPage"]
  Guard --> Prof[":studentId → StudentProfilePage"]
  Guard --> Edit[":studentId/edit → StudentEditPage"]
  Content --> Courses["/courses → CoursesPage"]
  Content --> Marks["/marks → MarksPage (+ Kafka Events)"]
  Content --> Lab["/learning-lab → Tabbed LearningLabPage (7 tabs)"]
  Content --> About["/about → AboutPage"]
  Content --> Login["/login → LoginPage"]
```

## Context API Data Flow

- **`AuthProvider`:** Simulated sessionStorage-backed demo auth (no passwords or fake JWTs). Guards UI routes under `/students/*`.
- **`StudentProvider`:** Live API-backed shared state (`students`, `loading`, `error`, `departments`, `refreshStudents`, `registerStudent`, `updateStudent`, `deleteStudent`).
- **`CourseProvider`:** Live API-backed read-only course list shared between Dashboard and `/courses`.

## Kafka Event Flow

1. `StudentService.createStudent()` commits the new student row inside MySQL `studentdb.students`.
2. An after-commit domain event listener publishes `StudentRegisteredEvent` (keyed by decimal `studentId`) to topic `student-events` (3 partitions).
3. `marks-service` consumes the event under group `marks-service-group` into an in-memory bounded history store (`GET /api/marks/events`, max 200 items).
4. **Known limitation:** Events committed during broker downtime are not automatically replayed, and in-memory history resets when `marks-service` restarts.
