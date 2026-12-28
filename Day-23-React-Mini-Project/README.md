# EduManage — Student Management System (Day 23 Final React Mini-Project)

Submission-ready full-stack **Student Management System** consolidating the entire Wipro TalentNext React phase (**Days 15–22**) on top of the verified **Day-14 Spring Boot microservices backend**.

## Project Objectives & Highlights

- **Cohesive Academic Admin UI (`EduManage`):** Responsive collapsible sidebar navigation, topbar with active view context & user pill, breadcrumbs, consistent `#17263D` / `#5276BD` / `#F4F6FA` design system, plain CSS3 (Flexbox & Grid).
- **Executive Dashboard (`/`):** Live API-backed totals (**Total Students**, **Total Courses**, **Marks Records**, **Departments**), **Quick Actions**, and **Microservice Connectivity** indicators (recent-activity timeline intentionally omitted because `Student` has no creation timestamp).
- **Full Student CRUD (MySQL-persisted via Gateway):** Server-side name search (debounced + cancelled via `AbortController`), exact department filter, sorting, pagination, registration (`POST` redirecting straight to profile), dynamic profiles (`/students/:studentId`), update (`/students/:studentId/edit`), and confirmation-gated deletion (`DELETE` returning `204`).
- **Courses & Marks Integration:** Honest empty states when `coursedb` / `marksdb` have `0` rows, plus live Kafka `STUDENT_REGISTERED` events consumed by `marks-service-group`.
- **Tabbed React Learning Lab (`/learning-lab`):** Cleanly organizes all Day 15–22 demonstrations into 7 tabs (`Components & JSX`, `Props & State`, `Events & Refs`, `Lifecycle`, `Forms`, `HOC & Render Props`, `Context & Router`) using strictly offline sample data.

## Technology Stack & Verified Versions

- **Frontend:** React `19.3.1`, Vite `8.4.6`, React Router DOM `7.18.8`, Context API, native `fetch`, plain CSS3, ESLint `9.39.5`
- **Backend:** Java `21.0.5`, Spring Boot `4.2.1`, Spring Cloud `2026.0.0`, Eureka, Spring Cloud Gateway WebFlux, OpenFeign, Resilience4J `2.4.0`, Spring Data JPA, Springdoc OpenAPI `3.2.1`
- **Infrastructure:** MySQL `8.0.40`, Apache Kafka KRaft `4.2.2`, Node.js `v24.14.0`, npm `11.5.2`

## Architecture Diagram

```mermaid
flowchart LR
  User["Browser User"] --> UI["EduManage React SPA\nhttp://localhost:5173"]
  UI -->|"native fetch"| GW["API Gateway\n:18080 (override) / :8080"]
  GW -.-> E["Eureka :8761"]
  GW --> S["student-service :8081"]
  GW --> C["course-service :8082"]
  GW --> M["marks-service :8083"]
  S --> SDB[("MySQL studentdb")]
  C --> CDB[("MySQL coursedb")]
  M --> MDB[("MySQL marksdb")]
  S -->|"after commit"| K["Kafka student-events :9092"]
  K --> M
```

## Project Structure

```text
Day-23-React-Mini-Project/
├── frontend/                  # EduManage React + Vite SPA
├── backend/                   # 5 Spring Boot microservices (copied clean from Day 22)
├── postman/                   # Collection v2.1 + Newman reports
├── screenshots/
│   ├── frontend/              # 31 fresh PNGs
│   ├── backend/               # 5 fresh PNGs
│   ├── database/              # 5 fresh PNGs
│   └── postman/               # 1 fresh PNG
├── docs/
│   ├── API_CONTRACTS.md
│   ├── ARCHITECTURE.md
│   ├── DEMO_GUIDE.md
│   ├── REACT_CONCEPTS.md
│   └── TEST_REPORT.md
├── .gitignore
└── README.md
```

## Prerequisites & Setup

### Environment Variables
- Set `DB_USERNAME` and `DB_PASSWORD` privately before starting `student-service`, `course-service`, and `marks-service` (MySQL `localhost:3306` with existing `studentdb`, `coursedb`, `marksdb`).
- Copy `frontend/.env.example` to `frontend/.env.local`:
  ```env
  VITE_API_BASE_URL=http://localhost:8080/api
  ```
  > Port `8080` was occupied locally by an unrelated Java process, so this verification used `--server.port=18080` and `VITE_API_BASE_URL=http://localhost:18080/api`.

### Startup Order
1. **MySQL 8** (`3306`) & **Apache Kafka KRaft** (`9092/9093` via `Day-14-Backend-Mini-Project/kafka/scripts/start-kafka.ps1`).
2. **Build & test all 5 Spring Boot services:**
   ```powershell
   cd backend
   foreach ($app in 'discovery-server','student-service','course-service','marks-service','api-gateway') {
     Push-Location $app; .\mvnw.cmd clean test package; Pop-Location
   }
   ```
3. **Start services:** `discovery-server` (`8761`) → `student-service` (`8081`) → `course-service` (`8082`) → `marks-service` (`8083`) → `api-gateway` (`8080` or `--server.port=18080`).
4. **Start React frontend:**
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
| EduManage Frontend | `http://localhost:5173/` |
| API Gateway (override used) | `http://localhost:18080/api` |
| Eureka Dashboard | `http://localhost:8761/` |
| Swagger UIs | `:8081/swagger-ui/index.html`, `:8082/...`, `:8083/...` |

**Simulated Frontend Login** (protects `/students/*` UI routes only — backend APIs are unauthenticated):
- **Email:** `student@example.com`
- **Password:** `Student@123`

## Testing & Postman Collection

- **Collection:** [Day-23-React-Mini-Project.postman_collection.json](./postman/Day-23-React-Mini-Project.postman_collection.json) (Collection v2.1, `baseUrl = http://localhost:18080/api`, 4 folders, 20 requests, 35 assertions, zero credentials/tokens)
- **Reports:** [newman-summary.txt](./postman/results/newman-summary.txt) · [newman-report.json](./postman/results/newman-report.json)

```powershell
npx --yes newman run "postman/Day-23-React-Mini-Project.postman_collection.json" `
  --reporters "cli,json" `
  --reporter-json-export "postman/results/newman-report.json" `
  --color off
```

## Verification Results

- **Maven (5 services):** `31/31` passed (`0` failures, `0` errors)
- **Newman (`18080`):** `20/20` requests, `35/35` assertions passed (`7.1s`)
- **Frontend (`lint` / `build`):** Exit `0` (`96` modules, `799ms`)
- **Browser E2E:** `23/23` passed + outage & recovery verified (`0` unexpected console errors, `0` exceptions)
- **MySQL preservation:** Exact baseline preserved (`12` students, `0` courses, `0` marks, `0` invalid marks, `0` duplicate emails)

## Documentation

- [ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [API_CONTRACTS.md](./docs/API_CONTRACTS.md)
- [REACT_CONCEPTS.md](./docs/REACT_CONCEPTS.md)
- [TEST_REPORT.md](./docs/TEST_REPORT.md)
- [DEMO_GUIDE.md](./docs/DEMO_GUIDE.md)

## Screenshot Index (42 Fresh PNGs)

### Frontend (`screenshots/frontend/` — 31)
[01-final-dashboard](./screenshots/frontend/01-final-dashboard.png) · [02-login-page](./screenshots/frontend/02-login-page.png) · [03-student-directory](./screenshots/frontend/03-student-directory.png) · [04-student-registration](./screenshots/frontend/04-student-registration.png) · [05-registration-success](./screenshots/frontend/05-registration-success.png) · [06-student-profile](./screenshots/frontend/06-student-profile.png) · [07-student-edit](./screenshots/frontend/07-student-edit.png) · [08-update-success](./screenshots/frontend/08-update-success.png) · [09-server-side-search](./screenshots/frontend/09-server-side-search.png) · [10-department-filter](./screenshots/frontend/10-department-filter.png) · [11-empty-search](./screenshots/frontend/11-empty-search.png) · [12-delete-confirmation](./screenshots/frontend/12-delete-confirmation.png) · [13-delete-success](./screenshots/frontend/13-delete-success.png) · [14-validation-errors](./screenshots/frontend/14-validation-errors.png) · [15-duplicate-email](./screenshots/frontend/15-duplicate-email.png) · [16-student-not-found](./screenshots/frontend/16-student-not-found.png) · [17-loading-state](./screenshots/frontend/17-loading-state.png) · [18-backend-unavailable](./screenshots/frontend/18-backend-unavailable.png) · [19-recovery-success](./screenshots/frontend/19-recovery-success.png) · [20-persistence-after-refresh](./screenshots/frontend/20-persistence-after-refresh.png) · [21-courses-page](./screenshots/frontend/21-courses-page.png) · [22-marks-page](./screenshots/frontend/22-marks-page.png) · [23-learning-lab-components](./screenshots/frontend/23-learning-lab-components.png) · [24-learning-lab-hooks](./screenshots/frontend/24-learning-lab-hooks.png) · [25-learning-lab-forms](./screenshots/frontend/25-learning-lab-forms.png) · [26-learning-lab-hoc-render-props](./screenshots/frontend/26-learning-lab-hoc-render-props.png) · [27-protected-route](./screenshots/frontend/27-protected-route.png) · [28-responsive-tablet](./screenshots/frontend/28-responsive-tablet.png) · [29-responsive-mobile](./screenshots/frontend/29-responsive-mobile.png) · [30-browser-console](./screenshots/frontend/30-browser-console.png) · [31-production-build](./screenshots/frontend/31-production-build.png)

### Backend (`screenshots/backend/` — 5)
[01-eureka-dashboard](./screenshots/backend/01-eureka-dashboard.png) · [02-gateway-connectivity](./screenshots/backend/02-gateway-connectivity.png) · [03-swagger-api-docs](./screenshots/backend/03-swagger-api-docs.png) · [04-kafka-verification](./screenshots/backend/04-kafka-verification.png) · [05-maven-test-results](./screenshots/backend/05-maven-test-results.png)

### Database (`screenshots/database/` — 5)
[01-baseline-verification](./screenshots/database/01-baseline-verification.png) · [02-created-student](./screenshots/database/02-created-student.png) · [03-updated-student](./screenshots/database/03-updated-student.png) · [04-deleted-student-verification](./screenshots/database/04-deleted-student-verification.png) · [05-final-database-preservation](./screenshots/database/05-final-database-preservation.png)

### Postman / Newman (`screenshots/postman/` — 1)
[01-newman-collection-runner](./screenshots/postman/01-newman-collection-runner.png)

## Known Limitations

- Simulated `AuthContext` guards frontend routes only and is not production-grade security.
- API Gateway used override port `18080` due to an unrelated local listener on `8080`.
- Kafka event history is in-memory (resets on restart) and commits during broker downtime are not auto-replayed.
- Cloud Postman workspace sync and native Postman desktop UI screenshots are unavailable (no Postman plugin connected).
- CLI/MySQL/Newman/Maven/console PNGs are genuine verbatim stdout captures rendered in headless Chrome.
