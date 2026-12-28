# Day 22 — ReactJS Evaluation and Backend Integration

Full-stack Student Management System integrating the **Day-21 React + Vite frontend** with the **Day-14 Spring Boot microservices backend** (Eureka, Spring Cloud Gateway, OpenFeign, Resilience4J, Apache Kafka, MySQL, and Springdoc OpenAPI).

## Four Mandatory Wipro Exercises

| # | Exercise | Status | Key Implementation |
|---|---|---|---|
| 1 | Connect React to Spring Boot (`fetch` client + services) | Completed | [httpClient.js](./frontend/src/api/httpClient.js), [studentApi.js](./frontend/src/api/studentApi.js), [courseApi.js](./frontend/src/api/courseApi.js), [marksApi.js](./frontend/src/api/marksApi.js) |
| 2 | Full Student CRUD + server-side search & MySQL persistence | Completed | [StudentDirectoryPage.jsx](./frontend/src/pages/students/StudentDirectoryPage.jsx), [StudentRegistrationPage.jsx](./frontend/src/pages/students/StudentRegistrationPage.jsx), [StudentProfilePage.jsx](./frontend/src/pages/students/StudentProfilePage.jsx), [StudentEditPage.jsx](./frontend/src/pages/students/StudentEditPage.jsx) |
| 3 | Loading, validation, conflict, empty, outage & recovery states | Completed | [frontend/src/components/ui/](./frontend/src/components/ui/) (`LoadingSpinner`, `LoadingSkeleton`, `ErrorMessage`, `EmptyState`, `SuccessMessage`, `ConfirmDialog`) |
| 4 | Final end-to-end mini-project evaluation | Completed | 31/31 Maven tests, 20/20 Newman requests (35/35 assertions), 23/23 browser E2E + outage/recovery, MySQL verified |

## Technology Stack

- **Frontend:** React `19.3.1`, Vite `8.4.6`, React Router DOM `7.18.8`, Context API, native `fetch`, plain CSS3 (Flexbox & Grid), ESLint `9.39.5`
- **Backend:** Java `21.0.5`, Spring Boot `4.2.1`, Spring Cloud `2026.0.0`, Eureka Discovery Server, Spring Cloud Gateway WebFlux, OpenFeign, Resilience4J `2.4.0`, Spring Data JPA, Springdoc OpenAPI `3.2.1`
- **Infrastructure:** MySQL `8.0.40`, Apache Kafka KRaft `4.2.2` (`C:\kafka\kafka_2.13-4.2.2`)
- **Runtime:** Node.js `v24.14.0`, npm `11.5.2`

## Prerequisites & Environment Variables

1. **MySQL 8** running on `localhost:3306` with existing `studentdb`, `coursedb`, and `marksdb` schemas. Set `DB_USERNAME` and `DB_PASSWORD` privately in your terminal before starting the three business services (never commit credentials).
2. **Frontend API URL:** Copy `frontend/.env.example` to `frontend/.env.local`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```
   > On this verification host port `8080` was occupied by an unrelated Java process, so the Gateway ran with `--server.port=18080` and `frontend/.env.local` pointed to `http://localhost:18080/api`.

## Startup Order

1. **MySQL 8** (`MySQL80` service on `3306`)
2. **Apache Kafka KRaft** (`9092` / controller `9093`):
   ```powershell
   & "..\Day-14-Backend-Mini-Project\kafka\scripts\start-kafka.ps1"
   ```
3. **Build & test all 5 Spring Boot services** (from `Day-22-React-Backend-Integration/backend/`):
   ```powershell
   foreach ($app in 'discovery-server','student-service','course-service','marks-service','api-gateway') {
     Push-Location $app; .\mvnw.cmd clean test package; Pop-Location
   }
   ```
4. **Start services in order:**
   - `discovery-server` → `http://localhost:8761/`
   - `student-service` (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`) → `http://localhost:8081/`
   - `course-service` (with DB env vars) → `http://localhost:8082/`
   - `marks-service` (with DB env vars) → `http://localhost:8083/`
   - `api-gateway` → `java -jar api-gateway/target/api-gateway-0.0.1-SNAPSHOT.jar` (add `--server.port=18080` if `8080` is busy)
5. **Start React frontend:**
   ```powershell
   cd frontend
   npm install
   npm run lint
   npm run build
   npm run dev   # http://localhost:5173/
   ```

## Application URLs & Demo Credentials

| Component | URL |
|---|---|
| React Frontend | `http://localhost:5173/` |
| API Gateway (override used) | `http://localhost:18080/api` (default `8080`) |
| Eureka Dashboard | `http://localhost:8761/` |
| Student Service / Swagger | `http://localhost:8081/swagger-ui/index.html` |
| Course Service / Swagger | `http://localhost:8082/swagger-ui/index.html` |
| Marks Service / Swagger | `http://localhost:8083/swagger-ui/index.html` |

**Simulated Frontend Login Credentials** (protects `/students/*` UI routes only — does not secure Spring Boot APIs):
- **Email:** `student@example.com`
- **Password:** `Student@123`

## How React Communicates with Spring Boot

All calls pass through [httpClient.js](./frontend/src/api/httpClient.js) using native `fetch` and `VITE_API_BASE_URL`:
- Uses `AbortController` timeouts (`8s`) and external cancellation to avoid stale search responses.
- Safely handles `HTTP 204 No Content` without calling `response.json()`.
- Maps Spring Boot `GlobalExceptionHandler` error bodies (`status`, `message`, `fieldErrors`) cleanly into `ApiError` objects without leaking Java stack traces.
- Never automatically retries `POST`, `PUT`, or `DELETE`.

```js
// frontend/src/api/studentApi.js
export function createStudent(payload, { signal } = {}) {
  return httpRequest('/students', {
    method: 'POST',
    body: {
      studentName: String(payload.studentName ?? '').trim(),
      department: String(payload.department ?? '').trim(),
      email: String(payload.email ?? '').trim(),
    },
    signal,
  })
}
```

### Temporary Frontend State vs Persistent Database Records

Unlike Days 18–21 (where newly registered students lived only in React state and vanished on refresh), Day-22 persists every `POST`, `PUT`, and `DELETE` in MySQL (`studentdb.students`). Full browser reloads on `/students/:studentId` re-fetch the live record directly through the API Gateway.

## Model Differences (Day 18–21 vs Day 14/22 Backend)

| Field | Days 18–21 Local Form | Day-14/22 Spring Boot `Student` |
|---|---|---|
| `studentId` | Frontend/sample ID | MySQL `AUTO_INCREMENT` `Long` |
| `studentName` | Included | Required (`@NotBlank`, max 255) |
| `department` | Included | Required on write (nullable on legacy DB rows) |
| `email` | Included | Required (`@Email`, case-insensitive unique) |
| `rollNumber`, `gender` | Included (local demo) | Not in backend schema (excluded from main forms) |
| `marks` | Inline on student | Owned separately by `marks-service` (`marksdb.marks`) |

Earlier local demos remain isolated in `/learning-lab` using offline sample arrays so they never contaminate persisted API state.

## CORS Configuration

Configured in [application.yml](./backend/api-gateway/src/main/resources/application.yml) with restricted development origins (no wildcard):
- `allowedOrigins`: `["http://localhost:4200", "http://localhost:5173"]`
- `allowedMethods`: `[GET, POST, PUT, DELETE, OPTIONS]`
- `allowedHeaders`: `[Content-Type, Accept]`

## Documentation Links

- [API_CONTRACTS.md](./docs/API_CONTRACTS.md) — Verified endpoint paths, schemas, query params, and error formats
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Mermaid diagrams (system, Context API, CRUD sequences, Kafka flow)
- [TEST_REPORT.md](./docs/TEST_REPORT.md) — Full Maven, Newman, browser E2E, outage/recovery, and MySQL results

## Postman Collection & Newman

- **File:** [Day-22-Backend-Integration.postman_collection.json](./postman/Day-22-Backend-Integration.postman_collection.json) (Collection v2.1, 4 folders, 20 requests, 35 assertions, zero credentials/tokens)
- **Variables:** `baseUrl` (`http://localhost:18080/api`), `studentId`, `testEmail`, `testStudentName`
- **Reports:** [newman-summary.txt](./postman/results/newman-summary.txt) · [newman-report.json](./postman/results/newman-report.json)

```powershell
npx --yes newman run "postman/Day-22-Backend-Integration.postman_collection.json" `
  --reporters "cli,json" `
  --reporter-json-export "postman/results/newman-report.json" `
  --color off
```

> No Postman MCP/workspace plugin is connected in this environment; cloud workspace sync and native Postman desktop UI screenshots are unavailable.

## Verification Summary

- **Maven (5 microservices):** `31/31` passed (`0` failures, `0` errors)
- **Newman (API Gateway `18080`):** `20/20` requests, `35/35` assertions passed (`6.9s`)
- **Frontend (`lint` & `build`):** Exit `0` (0 warnings/errors, `vite build` `663ms`)
- **Browser E2E:** `23/23` passed + outage & recovery verified (`0` unexpected console errors, `0` exceptions)
- **MySQL preservation:** Exact baseline preserved (`12` students, `0` courses, `0` marks, `0` invalid marks, `0` duplicate emails)

## Screenshot Index (44 PNGs)

### Frontend (`screenshots/frontend/` — 30)

| # | File | Description |
|---|---|---|
| 1 | [01-home-dashboard.png](./screenshots/frontend/01-home-dashboard.png) | Live Home dashboard (12 students, 0 courses, 0 marks, 3 Connected) |
| 2 | [02-api-backed-student-directory.png](./screenshots/frontend/02-api-backed-student-directory.png) | Real MySQL student directory with polished filter bar |
| 3 | [03-student-registration-form.png](./screenshots/frontend/03-student-registration-form.png) | Backend-aligned registration form |
| 4 | [04-registration-success.png](./screenshots/frontend/04-registration-success.png) | `POST` success with generated MySQL ID |
| 5 | [05-new-student-in-directory.png](./screenshots/frontend/05-new-student-in-directory.png) | Newly created student visible in directory |
| 6 | [06-dynamic-student-profile.png](./screenshots/frontend/06-dynamic-student-profile.png) | Dynamic profile fetched via `GET /api/students/{id}` |
| 7 | [07-student-edit-form.png](./screenshots/frontend/07-student-edit-form.png) | Edit form populated from backend |
| 8 | [08-student-update-success.png](./screenshots/frontend/08-student-update-success.png) | Updated profile after `PUT` |
| 9 | [09-student-search.png](./screenshots/frontend/09-student-search.png) | Server-side `/students/name/{q}` search |
| 10 | [10-department-filter.png](./screenshots/frontend/10-department-filter.png) | Server-side `/students/department/ECE` filter |
| 11 | [11-empty-search-results.png](./screenshots/frontend/11-empty-search-results.png) | `No Matching Students` empty state |
| 12 | [12-delete-confirmation.png](./screenshots/frontend/12-delete-confirmation.png) | Accessible delete confirmation modal |
| 13 | [13-delete-success.png](./screenshots/frontend/13-delete-success.png) | Directory success banner after `DELETE` |
| 14 | [14-required-field-validation.png](./screenshots/frontend/14-required-field-validation.png) | Required field validation |
| 15 | [15-invalid-email-validation.png](./screenshots/frontend/15-invalid-email-validation.png) | Invalid email format validation |
| 16 | [16-invalid-marks-validation.png](./screenshots/frontend/16-invalid-marks-validation.png) | Marks calculator (`>100`) validation in Learning Lab |
| 17 | [17-duplicate-email-error.png](./screenshots/frontend/17-duplicate-email-error.png) | Live `409 Conflict` duplicate email error |
| 18 | [18-student-not-found.png](./screenshots/frontend/18-student-not-found.png) | `404 Student Not Found` state |
| 19 | [19-loading-state.png](./screenshots/frontend/19-loading-state.png) | Skeleton loading state under throttled network |
| 20 | [20-backend-unavailable.png](./screenshots/frontend/20-backend-unavailable.png) | Honest `Unavailable` state during Gateway outage |
| 21 | [21-retry-recovery.png](./screenshots/frontend/21-retry-recovery.png) | Recovered `Connected` state after Gateway restart |
| 22 | [22-persistence-after-refresh.png](./screenshots/frontend/22-persistence-after-refresh.png) | Created student persists after full browser reload |
| 23 | [23-courses-page.png](./screenshots/frontend/23-courses-page.png) | Courses page honest empty state (`0` rows) |
| 24 | [24-marks-page.png](./screenshots/frontend/24-marks-page.png) | Marks page + live Kafka `STUDENT_REGISTERED` events |
| 25 | [25-protected-route.png](./screenshots/frontend/25-protected-route.png) | Guest redirect from `/students` to `/login` |
| 26 | [26-responsive-tablet.png](./screenshots/frontend/26-responsive-tablet.png) | Tablet layout (`768px`, no overflow) |
| 27 | [27-responsive-mobile.png](./screenshots/frontend/27-responsive-mobile.png) | Mobile layout (`390px`, no overflow) |
| 28 | [28-browser-network-api-request.png](./screenshots/frontend/28-browser-network-api-request.png) | Captured CDP `/api/` network request trace |
| 29 | [29-browser-console.png](./screenshots/frontend/29-browser-console.png) | E2E console & test matrix report (`0` unexpected errors) |
| 30 | [30-production-build.png](./screenshots/frontend/30-production-build.png) | `npm run lint` & `npm run build` report |

### Backend (`screenshots/backend/` — 8)

| # | File | Description |
|---|---|---|
| 1 | [01-eureka-dashboard.png](./screenshots/backend/01-eureka-dashboard.png) | Live Eureka registry (`4/4` UP) |
| 2 | [02-api-gateway-running.png](./screenshots/backend/02-api-gateway-running.png) | Gateway health & sample response (`18080`) |
| 3 | [03-student-service-running.png](./screenshots/backend/03-student-service-running.png) | Student Service health (`8081`, Resilience4J) |
| 4 | [04-course-service-running.png](./screenshots/backend/04-course-service-running.png) | Course Service health & `/courses` (`8082`) |
| 5 | [05-marks-service-running.png](./screenshots/backend/05-marks-service-running.png) | Marks Service health & Kafka events (`8083`) |
| 6 | [06-kafka-broker-running.png](./screenshots/backend/06-kafka-broker-running.png) | Kafka KRaft topic & listening ports (`9092/9093`) |
| 7 | [07-maven-test-results.png](./screenshots/backend/07-maven-test-results.png) | Exact Surefire XML summary (`31/31` passed) |
| 8 | [08-swagger-student-api.png](./screenshots/backend/08-swagger-student-api.png) | Live Swagger UI for Student Service |

### Database (`screenshots/database/` — 5)

| # | File | Description |
|---|---|---|
| 1 | [01-baseline-students.png](./screenshots/database/01-baseline-students.png) | Baseline MySQL counts (`12`, `0`, `0`) |
| 2 | [02-registered-student.png](./screenshots/database/02-registered-student.png) | MySQL row after `POST /api/students` |
| 3 | [03-updated-student.png](./screenshots/database/03-updated-student.png) | MySQL row after `PUT` update to `ECE` |
| 4 | [04-deleted-student-verification.png](./screenshots/database/04-deleted-student-verification.png) | Zero remaining rows after `DELETE` |
| 5 | [05-final-database-verification.png](./screenshots/database/05-final-database-verification.png) | Final read-only check (`12`, `0`, `0`, `0`, `0`) |

### Postman / Newman (`screenshots/postman/` — 1)

| # | File | Description |
|---|---|---|
| 1 | [01-newman-collection-runner.png](./screenshots/postman/01-newman-collection-runner.png) | Newman CLI execution report (`20/20`, `35/35`, `0` failed) |

## Limitations

- Port `8080` was occupied locally by an unrelated Java process, so runtime override `18080` was used for the API Gateway.
- Simulated frontend `AuthContext` guards UI routes only — backend REST APIs are not authenticated.
- `coursedb.courses` and `marksdb.marks` had `0` rows; honest empty states are shown without inserting fake records.
- Cloud Postman workspace sync and native Postman desktop UI screenshots are unavailable (no Postman plugin connected).
