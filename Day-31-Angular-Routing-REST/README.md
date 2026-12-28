# Day 31 — Angular Routing and REST API Integration

An independent multi-page Angular 21 full-stack application extending **EduManage Angular** (Day 30 foundation) with **Angular Router**, **`RouterLink` / `RouterOutlet`**, dynamic route parameters (`/students/:id`), **`HttpClient`**, loading & error handling, and **live persistence against the unmodified Spring Boot `Day-04-Exception-Handling` backend and MySQL `studentdb` database**.

## Objectives & Six Mandatory Wipro Exercises

| # | Wipro Exercise | Implementation | Status |
|---|---|---|---|
| 1 | Create routes (`/home`, `/students`, `/students/:id`, `/add-student`) | Defined in `src/app/app.routes.ts` plus `/students/:id/edit`, `/learning`, `/` redirect, and `**` 404 | Complete |
| 2 | Implement `RouterLink` and `RouterOutlet` | Root layout uses `<router-outlet>`; responsive header navbar uses `routerLink` + `routerLinkActive` | Complete |
| 3 | Implement dynamic routing | `StudentDetails` and `StudentEdit` subscribe reactively to `ActivatedRoute.paramMap` + `switchMap` | Complete |
| 4 | Use `HttpClient` to connect Angular with Spring Boot REST APIs | `provideHttpClient()` + refactored `StudentService` calling `/api/students` and `/api/departments` via dev proxy | Complete |
| 5 | Display student records from MySQL through backend API | Live MySQL `studentdb.students` records (`12` baseline rows, `4` departments, computed avg `71.04`) | Complete |
| 6 | Implement loading and error handling | Loading spinners, `finalize()`, `400/401/403/404/409/500/0` mapping, Retry button, duplicate-submit prevention | Complete |

## Technology Stack & Verified Versions

| Tool / Package | Version |
|---|---|
| Node.js | `v24.14.0` |
| npm | `11.5.2` |
| Angular CLI | `21.2.34` |
| Angular (`core`, `common`, `compiler`, `forms`, `platform-browser`, `router`) | `21.2.28` |
| TypeScript | `5.9.3` |
| RxJS | `7.8.2` |
| Vitest | `4.1.12` |
| Java / Spring Boot (reused unmodified) | Java `21.0.5`, Spring Boot `4.2.1` (`Day-04-Exception-Handling`) |
| Database | MySQL `8.0` (`studentdb` — `students` & `departments` tables) |

## Backend Reuse Decision

We reused the existing standalone **`Day-04-Exception-Handling`** Spring Boot project **without modifying any files** because it:
- Runs directly on port `8000` (no Eureka, Gateway, or Kafka microservices needed).
- Connects to `jdbc:mysql://localhost:3306/studentdb` with non-destructive `spring.jpa.hibernate.ddl-auto=validate`.
- Enforces `@Valid` Bean Validation on `StudentRequest` and maps `400`, `404`, `409`, and `500` via `GlobalExceptionHandler` with stacktraces disabled.
- Exposes both `/students` CRUD and `/departments`.

See full contract details in [`API_CONTRACT.md`](API_CONTRACT.md).

## Architecture Diagram

```mermaid
flowchart LR
  R["Angular Router<br/>(app.routes.ts)"] --> C["Routed Components<br/>(Home, Students, Details, Add, Edit)"]
  C --> S["StudentService<br/>(HttpClient)"]
  S --> P["Angular Dev Proxy<br/>(/api → :8000)"]
  P --> CTRL["Spring Boot REST Controller<br/>(/students, /departments)"]
  CTRL --> SVC["Service Layer<br/>(@Transactional + Validation)"]
  SVC --> JPA["Spring Data JPA Repository"]
  JPA --> DB[("MySQL 8.0<br/>studentdb.students")]
```

## Route Table

| Route | Component | Purpose |
|---|---|---|
| `/` | Redirect → `/home` | Default landing redirect |
| `/home` | `Home` | Overview, architecture flow & live backend connectivity check |
| `/students` | `StudentManagement` | Live MySQL directory, summary stats, search, dept filter, delete confirm |
| `/students/:id` | `StudentDetails` | Dynamic student profile with reactive `paramMap` + `switchMap` |
| `/students/:id/edit` | `StudentEdit` | Edit existing student (`PUT /api/students/:id`, immutable ID) |
| `/add-student` | `StudentRegistration` | Create new student (`POST /api/students`, server-generated ID) |
| `/learning` | `Learning` | Isolated Days 26–30 sandbox using `DemoStudentService` |
| `**` | `NotFound` | `404 — Page Not Found` fallback route |

## Development Proxy & CORS

Local development forwards `/api/*` from `http://localhost:4200` to `http://localhost:8000/*` via [`proxy.conf.json`](proxy.conf.json):

```json
{
  "/api": {
    "target": "http://localhost:8000",
    "secure": false,
    "changeOrigin": true,
    "pathRewrite": { "^/api": "" },
    "logLevel": "info"
  }
}
```

> **Note:** The Angular dev proxy is strictly for local development and avoids adding wildcard CORS to `Day-04-Exception-Handling`. Production deployments should route `/api` through a reverse proxy or configure origin-restricted CORS on the backend.

## Day-30 In-Memory vs. Day-31 Persistent Data

| Aspect | Day 30 (Services & DI) | Day 31 (Routing & REST API) |
|---|---|---|
| Data Source | In-memory Angular `signal` array | MySQL `studentdb.students` via Spring Boot |
| Persistence | Resets on browser refresh | Persists across browser refreshes & restarts |
| Service Transport | Synchronous local methods | Asynchronous `HttpClient` returning `Observable<T>` |
| Navigation | Single-page scroll | Multi-page `RouterLink` / `RouterOutlet` / `/students/:id` |

## Project Structure

```text
Day-31-Angular-Routing-REST/
├── public/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/                (RouterLink + RouterLinkActive + mobile menu)
│   │   │   ├── footer/
│   │   │   ├── home/                  (Live backend connectivity check)
│   │   │   ├── student-management/    (/students directory)
│   │   │   ├── student-details/       (/students/:id dynamic route)
│   │   │   ├── student-editor/        (Reusable Add/Edit form)
│   │   │   ├── student-registration/  (/add-student)
│   │   │   ├── student-edit/          (/students/:id/edit)
│   │   │   ├── student-summary/       (Live backend-supported stats)
│   │   │   ├── learning/              (/learning isolated Days 26–30 archive)
│   │   │   └── not-found/             (** 404 page)
│   │   ├── services/
│   │   │   ├── student.ts             (HttpClient StudentService)
│   │   │   ├── student.spec.ts        (HttpTestingController unit tests)
│   │   │   └── demo-student.ts        (Isolated DemoStudentService for /learning)
│   │   ├── models/
│   │   │   └── student-api.model.ts   (StudentDto, DepartmentDto, request DTOs)
│   │   ├── app.routes.ts
│   │   ├── app.config.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   └── app.spec.ts
│   ├── main.ts
│   ├── index.html
│   └── styles.css
├── postman/
│   └── Day-31-Angular-Routing-REST.postman_collection.json
├── screenshots/                       (39 genuine PNG screenshots)
├── results/                           (Build, Vitest, Newman, MySQL & browser reports)
├── proxy.conf.json
├── API_CONTRACT.md
├── angular.json
├── package.json
├── package-lock.json
└── README.md
```

## Startup Instructions

### 1. MySQL
Ensure MySQL service (`MySQL80`) is running with existing database `studentdb`. Supply credentials via environment variables (never commit passwords):
- `DB_USERNAME` (defaults to `root`)
- `DB_PASSWORD` (required)

### 2. Spring Boot Backend (`Day-04-Exception-Handling`)
```powershell
cd ..\Day-04-Exception-Handling
.\mvnw.cmd spring-boot:run -DskipTests
```
Runs at `http://localhost:8000`.

### 3. Angular Frontend (`Day-31-Angular-Routing-REST`)
```powershell
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port 4200 --proxy-config proxy.conf.json
```
Open `http://localhost:4200/`.

### 4. Postman Collection Import & Execution
Import [`postman/Day-31-Angular-Routing-REST.postman_collection.json`](postman/Day-31-Angular-Routing-REST.postman_collection.json) (Collection v2.1, `baseUrl=http://localhost:8000`). Run via Postman Runner or Newman:
```powershell
npx --yes newman run postman\Day-31-Angular-Routing-REST.postman_collection.json -r "cli,json" --reporter-json-export results\newman-report.json
```
The collection creates a unique fictional record, captures `studentId`, executes `GET`/`PUT`/`DELETE`, verifies `404` and `400` responses, and leaves MySQL clean.

## Actual Verification Results

- **Production build (`ng build --configuration=production`):** Exit code `0`, initial bundle `506.94 kB` (`120.59 kB` transfer) in `19.644 s`. Two non-blocking warnings: initial bundle `6.93 kB` above `500 kB` warning budget (due to including the Day 26–30 learning archive eagerly) and inherited Day-26 `student.css` (`6.28 kB` vs `4.00 kB`). Budgets left untouched. Log: [`results/build-output.txt`](results/build-output.txt).
- **Automated Vitest tests (`ng test --watch=false`):** Exit code `0`, **`24/24` files, `52/52` tests passed** in `11.51 s`. Includes `HttpTestingController` tests, `RouterTestingHarness` route tests, component loading/error/retry tests, and Day 26–30 archive regressions. Log: [`results/test-results.txt`](results/test-results.txt).
- **Newman Postman suite:** Exit code `0`, **`8/8` requests, `15/15` assertions, `0` failed** (`1292 ms`). Log: [`results/newman-output.txt`](results/newman-output.txt) & [`results/newman-report.json`](results/newman-report.json).
- **Live full-stack browser E2E (`:4200` → `:8000` → MySQL `studentdb`):** **`22/22` checks passed** (after updating the `409` duplicate email assertion to match the backend's actual `"Email is already registered"` text), **`0` unexpected console errors**, **`0` page exceptions**, zero horizontal overflow at `1440px`, `1024px`, `768px`, and `390px`. Reports: [`results/browser-verification.json`](results/browser-verification.json), [`results/network-log.json`](results/network-log.json).
- **MySQL cleanup verified:** Baseline `12` records preserved unchanged; temporary browser test record (`kavya.day31.e2e@example.test`) created, refreshed, updated, and deleted cleanly (`0` remaining).

## Screenshot Index (39 Genuine Screenshots)

> Screenshots `01`, `03`–`23`, and `37` are direct live headless Chrome captures of `http://localhost:4200/`. Screenshots `02`, `24`–`36`, `38`, and `39` are clearly labelled rendered views of genuine captured HTTP, CDP Network, Newman, MySQL CLI, build, and Vitest outputs stored under `results/`.

| # | Filename | Description | Source |
|---|---|---|---|
| 01 | `screenshots/01-angular-application-running.png` | Home route running with live `Connected` badge | Live browser |
| 02 | `screenshots/02-spring-boot-backend-running.png` | Live HTTP `200 OK` check on `http://localhost:8000/students` | Rendered HTTP probe |
| 03 | `screenshots/03-home-route.png` | `/home` page layout & architecture flow | Live browser |
| 04 | `screenshots/04-students-route.png` | `/students` displaying 12 live MySQL records (`71.04` avg) | Live browser |
| 05 | `screenshots/05-active-navigation.png` | Active `RouterLinkActive` styling on `Students` tab | Live browser |
| 06 | `screenshots/06-router-outlet-demonstration.png` | Routed component rendered inside `<router-outlet>` | Live browser |
| 07 | `screenshots/07-dynamic-student-details-route.png` | Dynamic `/students/1` (`Sai Manikanta`) | Live browser |
| 08 | `screenshots/08-direct-url-navigation.png` | Direct URL load `/students/2` (`Anusha Reddy`) | Live browser |
| 09 | `screenshots/09-student-not-found.png` | `/students/999999` showing Student Not Found (`404`) | Live browser |
| 10 | `screenshots/10-add-student-route.png` | `/add-student` editor filled with test student | Live browser |
| 11 | `screenshots/11-student-created-successfully.png` | Redirected to created student details with success banner | Live browser |
| 12 | `screenshots/12-student-persisted-after-refresh.png` | Created student persisted after full browser refresh | Live browser |
| 13 | `screenshots/13-edit-student-route.png` | `/students/:id/edit` with immutable ID | Live browser |
| 14 | `screenshots/14-student-updated-successfully.png` | Updated student (`96 / 100`) verified via `GET` | Live browser |
| 15 | `screenshots/15-delete-confirmation.png` | Inline accessible delete confirmation panel | Live browser |
| 16 | `screenshots/16-student-deleted-successfully.png` | Student deleted and count returned to `12` | Live browser |
| 17 | `screenshots/17-student-search.png` | Real-time search on live MySQL records | Live browser |
| 18 | `screenshots/18-department-filter.png` | Department filter (`Computer Science`) | Live browser |
| 19 | `screenshots/19-loading-state.png` | Spinner shown during delayed `GET /api/students` | Live browser |
| 20 | `screenshots/20-backend-connection-error.png` | Network failure (`status 0`, CDP simulated refusal) | Live browser |
| 21 | `screenshots/21-retry-successful.png` | `Retry` button recovering live `12` records | Live browser |
| 22 | `screenshots/22-validation-error.png` | Real backend `409 Conflict` (`Email is already registered`) | Live browser |
| 23 | `screenshots/23-page-not-found.png` | Wildcard `**` route rendering `404 — Page Not Found` | Live browser |
| 24 | `screenshots/24-browser-network-get.png` | CDP Network capture — `GET /api/students` | Rendered CDP log |
| 25 | `screenshots/25-browser-network-post.png` | CDP Network capture — `POST /api/students` | Rendered CDP log |
| 26 | `screenshots/26-browser-network-put.png` | CDP Network capture — `PUT /api/students/:id` | Rendered CDP log |
| 27 | `screenshots/27-browser-network-delete.png` | CDP Network capture — `DELETE /api/students/:id` | Rendered CDP log |
| 28 | `screenshots/28-postman-get-all-students.png` | Newman result — `GET All Students` (`200`) | Rendered Newman log |
| 29 | `screenshots/29-postman-get-student-by-id.png` | Newman result — `GET Student by ID` (`200`) | Rendered Newman log |
| 30 | `screenshots/30-postman-create-student.png` | Newman result — `POST Create Student` (`201`) | Rendered Newman log |
| 31 | `screenshots/31-postman-update-student.png` | Newman result — `PUT Update Student` (`200`) | Rendered Newman log |
| 32 | `screenshots/32-postman-delete-student.png` | Newman result — `DELETE Student` (`204`) | Rendered Newman log |
| 33 | `screenshots/33-mysql-existing-records.png` | MySQL baseline `SELECT` (12 rows) | Rendered MySQL CLI |
| 34 | `screenshots/34-mysql-created-record.png` | MySQL `SELECT` confirming created test row | Rendered MySQL CLI |
| 35 | `screenshots/35-mysql-updated-record.png` | MySQL `SELECT` confirming updated marks & name | Rendered MySQL CLI |
| 36 | `screenshots/36-mysql-delete-verification.png` | MySQL `COUNT(*)` confirming cleanup (`0` left, `12` total) | Rendered MySQL CLI |
| 37 | `screenshots/37-responsive-mobile.png` | Mobile viewport (`390×844`, zero overflow) | Live browser |
| 38 | `screenshots/38-production-build.png` | Production build output (`506.94 kB`, exit `0`) | Rendered UTF-8 log |
| 39 | `screenshots/39-automated-test-results.png` | Vitest results (`24/24` files, `52/52` passed) | Rendered UTF-8 log |

## Concepts Learned & Next Steps (Day 32)
- Configuring modern standalone routing (`provideRouter`, `RouterLink`, `RouterLinkActive`, `RouterOutlet`, dynamic params, wildcard `404`).
- Replacing in-memory signals with typed `HttpClient` calls mapped cleanly through RxJS `map` / `catchError` / `finalize`.
- Distinguishing backend schema contracts (`department` entity object vs. plain string, server-generated IDs) and proxying `/api` to Spring Boot cleanly.
- Ready to continue in **Day 32** with dedicated **Angular Forms** (Reactive Forms & advanced validation) on top of this real full-stack API foundation.

## Known Limitations
- Backend failure (`20-backend-connection-error.png`) and loading delay (`19-loading-state.png`) were triggered deterministically via Chrome DevTools Protocol `Fetch` interception rather than tearing down the live backend mid-run.
- Screenshots `02`, `24`–`36`, `38`, and `39` are rendered UTF-8 report views rather than native OS terminal, Postman GUI, or MySQL Workbench window captures.
- Production build emits two non-blocking budget warnings (`506.94 kB` vs `500 kB` initial bundle due to the eagerly imported `/learning` archive, and inherited Day-26 `student.css` `6.28 kB` vs `4.00 kB`).
