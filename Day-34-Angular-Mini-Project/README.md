# Day 34 — EduManage Student Management System (Final Evaluation & Optimization)

Final, submission-ready Angular 21 + Angular Material 21 Student Management System built on the Day-33 foundation (`Day-33-Angular-Material`) and connected via the Angular development proxy (`/api` → `http://localhost:8000`) to the **unmodified** Spring Boot backend (`Day-04-Exception-Handling`) and MySQL 8.0 `studentdb` database.

> **Scope & Safety Notice:** This project completes **Day 34 only**. `Day-01`–`Day-33`, `Day-04-Exception-Handling`, `ESTATE`, `MOTOR`, and `Capstone-Project` were not modified. EduManage has **no authentication/JWT** on the reused standalone backend and is intended strictly as a **local educational application** — not a production-secured student records system.

---

## 1. Problem Statement & Objectives

Educational institutes need a fast, accessible, responsive web interface to view, search, sort, paginate, register, update, and safely delete student records stored in MySQL without exposing database credentials to the browser.

**Objectives achieved in Day 34:**
1. Preserve all Angular fundamentals, component communication, lifecycle hooks, DI, routing, forms, and Angular Material workflows from Days 25–33.
2. Reduce the production `initial` bundle strictly below the `500 kB` budget (without raising budgets or disabling optimizations).
3. Reduce inherited `student.css` strictly below the `4 kB` component CSS budget.
4. Eliminate all isolated-test `Error retrieving icon` stderr messages cleanly (without suppressing `console.error`).
5. Stabilize automated testing with a reproducible low-memory Vitest config (`maxWorkers: 2`).
6. Move browser verification scripts into the repository (`scripts/`) and expand Postman regression coverage to `14` requests.
7. Verify row-by-row MySQL integrity before and after all CRUD tests.
8. Deliver complete evaluation, viva, and live demonstration documentation.

---

## 2. Technology Stack & Verified Versions

| Layer | Technology / Version |
|---|---|
| Runtime / Package Manager | Node.js `24.14.0`, npm `11.5.2` |
| Frontend Framework | Angular `21.2.28`, Angular CLI `21.2.34`, TypeScript `5.9.3`, RxJS `7.8.2` |
| UI Component Library | Angular Material `21.2.14`, Angular CDK `21.2.14` (local offline SVG icons) |
| Testing | Vitest `4.1.12` (`maxWorkers: 2` via `vitest-lowmem.config.mjs`) |
| Backend API (reused unmodified) | `Day-04-Exception-Handling` — Java `21`, Spring Boot `4.2.1`, Spring Data JPA, Jakarta Validation (`localhost:8000`) |
| Database | MySQL `8.0` — schema `studentdb` (`students` and `departments`) |
| API & Browser Verification | Newman (Postman Collection v2.1), headless Chrome CDP (`scripts/verify-browser.mjs`) |

---

## 3. Application Architecture

```mermaid
flowchart LR
  UI["Angular Material UI\n(MatToolbar, MatSidenav, MatTable, MatDialog)"] --> Router["Angular Router\n(Lazy Feature Routes)"]
  Router --> Comps["Components & Forms\n(Dashboard, Directory, TD & Reactive Forms)"]
  Comps --> Svc["StudentService\n(Injectable Singleton)"]
  Svc --> Http["HttpClient\n(/api -> Dev Proxy)"]
  Http --> Ctrl["Spring Boot REST Controller\n(Day-04-Exception-Handling :8000)"]
  Ctrl --> SvcBE["Backend Service Layer\n(Validation & Exception Handler)"]
  SvcBE --> JPA["Spring Data JPA\n(Hibernate validate)"]
  JPA --> DB[("MySQL 8.0\nstudentdb (students, departments)")]
```

**Why Angular communicates through Spring Boot:** Browsers cannot safely open raw TCP connections to MySQL, and embedding DB credentials in frontend code exposes the entire database. Spring Boot enforces DTO validation, business rules, duplicate email checks (`409 Conflict`), and safe JPA persistence.

---

## 4. Angular Concepts & Material Components

- **Angular fundamentals (isolated in `/learning`):** Standalone components, interpolation, property/event/two-way binding, `@if`/`@for`/`@switch`, `ngClass`/`ngStyle`, built-in pipes (`UpperCase`, `LowerCase`, `Date`, `Currency`, `Decimal`).
- **Component communication:** `@Input`, `@Output`, `EventEmitter`, reusable `StudentCard`.
- **Lifecycle hooks:** All 8 (`ngOnChanges`, `ngOnInit`, `ngDoCheck`, `ngAfterContentInit`, `ngAfterContentChecked`, `ngAfterViewInit`, `ngAfterViewChecked`, `ngOnDestroy`) with real `ng-content`, `ViewChild`, and cleanup.
- **Services & DI:** `providedIn: 'root'`, constructor DI (`StudentComponent`), `inject()` (`Dashboard`, `StudentManagement`, forms), Signals + RxJS Observables.
- **Mandatory 9 Angular Material components:** `MatToolbar`, `MatSidenav`, `MatTable`, `MatPaginator` (client-side `[5, 10, 25]`), `MatSort` (numeric marks & nested department), `MatFormField`, `MatInput`, `MatButton`, `MatDialog` — plus `MatCard`, `MatSelect`, `MatSnackBar`, `MatProgressSpinner`, and local offline `MatIcon`.

---

## 5. Routes & REST API Contract

### Routes (All Lazy-Loaded)

| Route | Component | Purpose |
|---|---|---|
| `/` | Redirect → `/dashboard` | Default landing route |
| `/dashboard` | `Dashboard` | Live MySQL KPIs, department distribution, pass/fail breakdown |
| `/home` | `Home` | Project overview |
| `/students` | `StudentManagement` | `MatTable` directory with search, dept/result filters, sorting, pagination, `MatDialog` delete |
| `/students/:id` | `StudentDetails` | Dynamic student details view (handles invalid IDs & `404`) |
| `/students/:id/edit` | `StudentEdit` | Reactive edit form (`PUT /api/students/{id}`) |
| `/add-student` | Redirect → `/forms/reactive` | Shortcut alias |
| `/forms/template-driven` | `TemplateDrivenForm` | `ngForm`/`ngModel` Material registration form |
| `/forms/reactive` | `ReactiveForm` | Typed `FormGroup` Material registration form |
| `/forms/comparison` | `FormsComparison` | Side-by-side TD vs Reactive comparison |
| `/learning` | `Learning` | Preserved Days 25–30 learning archive |
| `**` | `NotFound` | Fallback 404 page |

### Backend API (`API_CONTRACT.md` — `Day-04-Exception-Handling` at `http://localhost:8000`)

| Method | Endpoint | Operation | Success | Errors |
|---|---|---|---|---|
| `GET` | `/students` | Retrieve all students | `200 OK` | `500` |
| `GET` | `/students/{id}` | Retrieve one student | `200 OK` | `400`, `404` |
| `POST` | `/students` | Register student (server-generated ID) | `201 Created` | `400`, `404`, `409` |
| `PUT` | `/students/{id}` | Update student | `200 OK` | `400`, `404`, `409` |
| `DELETE` | `/students/{id}` | Delete student | `204 No Content` | `400`, `404` |
| `GET` | `/departments` | Retrieve departments | `200 OK` | `500` |

**Database relationship:** `students.department_id` references `departments.department_id` (nullable — rendered as `Unassigned`).

**Frontend vs Backend Validation:** Angular enforces immediate UX checks (`required`, non-whitespace, `minlength(3)`, Unicode name pattern, `email`, `min(0)`, `max(100)`, `allowedDepartmentValidator`), while Spring Boot enforces authoritative Jakarta Bean Validation (`@NotBlank`, `@Email`, `@DecimalMin`/`@DecimalMax`, case-insensitive unique email → `409`). See [`results/code-review.md`](results/code-review.md).

---

## 6. Performance Optimization & Code Quality (Day-33 vs Day-34)

| Metric | Day-33 Baseline | Day-34 Final | Change |
|---|---:|---:|---:|
| Initial raw bundle | `603.89 kB` | **`493.03 kB`** | **`-110.86 kB` (`-18.36%`)** |
| Initial transfer size | `145.05 kB` | **`124.45 kB`** | **`-20.60 kB` (`-14.20%`)** |
| `main` chunk | `78.50 kB` | **`42.21 kB`** | `-36.29 kB` (`-46.23%`) |
| `learning` lazy chunk | `115.72 kB` | **`112.68 kB`** | `-3.04 kB` (`-2.63%`) |
| `dashboard` loading | Eager | Lazy (`8.12 kB`) | Moved out of initial |
| `@angular/forms` (`48.90 kB`) | Eager (via `MatListModule`) | Lazy chunk | Moved out of initial |
| `student.css` (`4.00 kB` budget) | `6.28 kB` (WARN) | **`≤ 4.00 kB` (0 warnings)** | Resolved |
| Total build warnings | `2` | **`0`** | **`-100%`** |
| Icon stderr errors in tests | Present in isolated specs | **`0`** | **`-100%`** |

Full analysis: [`results/baseline-audit.md`](results/baseline-audit.md) · [`results/performance-comparison.md`](results/performance-comparison.md) · [`results/code-review.md`](results/code-review.md)

---

## 7. Running & Reproducing Verification

### Prerequisites
- MySQL 8.0 running with `studentdb` and `DB_PASSWORD` set in your environment.
- Unmodified backend running:
  ```powershell
  cd d:\WTN-FullStack-Practice\Day-04-Exception-Handling
  .\mvnw.cmd spring-boot:run -DskipTests
  ```

### Frontend & Verification Commands
```powershell
cd d:\WTN-FullStack-Practice\Day-34-Angular-Mini-Project
npm ci
npm start                  # http://localhost:4200 (proxy -> http://localhost:8000)
npm run build:production   # Zero-warning production build
npm run test:ci            # Full Vitest suite (maxWorkers: 2)

# Full Newman (14 requests) + live headless Chrome (49 checks, 40 screenshots)
.\scripts\run-verification.ps1
```

---

## 8. Actual Verified Results

| Suite | Result | Details |
|---|---|---|
| **Production Build** | **PASS (`0` warnings)** | `493.03 kB` initial / `124.45 kB` transfer (`4.199s` warm rebuild) — [`results/build-output.txt`](results/build-output.txt) |
| **Vitest Unit Tests** | **`30/30` files, `60/60` tests** | `5.11s`, `maxWorkers: 2`, **`0` icon retrieval errors** — [`results/test-results.txt`](results/test-results.txt) |
| **Postman / Newman** | **`14/14` requests, `27/27` assertions** | `1.33s`, Collection v2.1 (`baseUrl=http://localhost:8000`), `0` failed — [`results/newman-output.txt`](results/newman-output.txt) |
| **Live Browser E2E** | **`49/49` checks passed** | `0` console errors, `0` exceptions, `0` overflow (`1440/1024/768/390`), `0` invalid POSTs, `404` after delete — [`results/browser-verification.json`](results/browser-verification.json) |
| **MySQL Integrity** | **100% preserved** | Baseline `12` students & `4` departments byte-exact after cleanup (`0` temp rows remaining) — [`results/mysql-integrity-verification.txt`](results/mysql-integrity-verification.txt) |
| **Screenshots** | **`40/40` PNGs** | `01`–`35` live Chrome captures; `36`–`40` rendered reports from actual saved logs |

---

## 9. Evaluation, Viva & Demo Documentation

- [`documentation/EVALUATION.md`](documentation/EVALUATION.md) — Requirement traceability matrix (Days 25–34) & Wipro 10-mark self-assessment
- [`documentation/VIVA_QUESTIONS.md`](documentation/VIVA_QUESTIONS.md) — 32 concise viva questions & answers grounded in EduManage
- [`documentation/DEMONSTRATION.md`](documentation/DEMONSTRATION.md) — 5–7 minute live demo script & speaking notes

---

## 10. Project Structure

```text
Day-34-Angular-Mini-Project/
├── documentation/          # EVALUATION.md, VIVA_QUESTIONS.md, DEMONSTRATION.md
├── postman/                # Day-34-Angular-Mini-Project.postman_collection.json (14 reqs)
├── public/                 # Local SVG assets (edumanage-mark.svg, student-avatar.svg)
├── results/                # Audits, comparisons, build/test/newman/mysql/browser logs
├── screenshots/            # 40 verified PNGs (01-40)
├── scripts/                # verify-browser.mjs, run-verification.ps1
├── src/                    # Angular 21 source (components, services, models, utils)
├── API_CONTRACT.md
├── angular.json
├── package.json
├── package-lock.json
├── proxy.conf.json
├── vitest-lowmem.config.mjs
└── README.md
```

---

## 11. Known Limitations & Future Improvements

- **Sidebar subtitle label:** The minor subtitle under the `EduManage` brand mark in `app.html` still reads `Day 33 · Material 21`; functional labels, docs, and verification reports reflect Day 34.
- **No authentication / authorization:** Reused Day-04 standalone backend is open for local educational practicals; JWT/Spring Security and microservices integration belong to the capstone phase.
- **Client-side pagination & sorting:** `Day-04-Exception-Handling` returns an unpaginated array from `GET /students`, so `MatPaginator` and `MatSort` run client-side.
- **Dev proxy:** `proxy.conf.json` is for local development only; production deployments require a reverse proxy or scoped CORS.
- **Global stylesheet:** `styles.css` (`30.37 kB` raw / `5.24 kB` transfer) retains shared styles for the `/learning` archive alongside the Material M3 prebuilt theme.

---

## 12. Screenshots Index (40 PNGs)

| # | File | Description |
|---|---|---|
| 01 | [01-final-edumanage-dashboard.png](screenshots/01-final-edumanage-dashboard.png) | Final EduManage dashboard (single active nav item, live KPIs) |
| 02 | [02-dashboard-summary-cards.png](screenshots/02-dashboard-summary-cards.png) | Live summary cards (`12` students, `4` depts, `71.04` avg, `10` pass, `2` fail) |
| 03 | [03-department-distribution.png](screenshots/03-department-distribution.png) | Students by department distribution bars |
| 04 | [04-material-toolbar.png](screenshots/04-material-toolbar.png) | `MatToolbar` with live `API Connected` indicator |
| 05 | [05-material-sidebar.png](screenshots/05-material-sidebar.png) | Cleaned 6-link desktop `MatSidenav` drawer |
| 06 | [06-final-student-directory.png](screenshots/06-final-student-directory.png) | 8-column `MatTable` student directory (default page size `5`) |
| 07 | [07-student-search.png](screenshots/07-student-search.png) | Live student search results |
| 08 | [08-department-filter.png](screenshots/08-department-filter.png) | Department filter (`Computer Science`) |
| 09 | [09-combined-filters.png](screenshots/09-combined-filters.png) | Combined search + department + pass/fail filter |
| 10 | [10-student-sorting.png](screenshots/10-student-sorting.png) | Numeric `MatSort` on marks (`0, 0, 65, 72, 80...`) |
| 11 | [11-material-pagination.png](screenshots/11-material-pagination.png) | `MatPaginator` page 2 (`6 – 10 of 12`) |
| 12 | [12-page-size-selection.png](screenshots/12-page-size-selection.png) | Page size changed to `10` rows |
| 13 | [13-template-driven-registration.png](screenshots/13-template-driven-registration.png) | Template-Driven registration form |
| 14 | [14-reactive-registration.png](screenshots/14-reactive-registration.png) | Reactive registration form with status chips |
| 15 | [15-form-validation.png](screenshots/15-form-validation.png) | Required field validation blocking empty submit |
| 16 | [16-invalid-email-validation.png](screenshots/16-invalid-email-validation.png) | Invalid email `mat-error` validation |
| 17 | [17-invalid-marks-validation.png](screenshots/17-invalid-marks-validation.png) | Marks `>100` validation (`0` invalid POSTs sent) |
| 18 | [18-student-registration-success.png](screenshots/18-student-registration-success.png) | Successful registration with generated server ID |
| 19 | [19-created-student-in-table.png](screenshots/19-created-student-in-table.png) | Newly created student displayed in `MatTable` |
| 20 | [20-student-details.png](screenshots/20-student-details.png) | Dynamic `/students/:id` details card |
| 21 | [21-reactive-edit-form.png](screenshots/21-reactive-edit-form.png) | Reactive edit form pre-populated from API |
| 22 | [22-student-update-success.png](screenshots/22-student-update-success.png) | Details updated to `98 / 100` via `PUT` |
| 23 | [23-material-delete-dialog.png](screenshots/23-material-delete-dialog.png) | `MatDialog` delete confirmation modal |
| 24 | [24-delete-cancelled.png](screenshots/24-delete-cancelled.png) | Record preserved after clicking Cancel |
| 25 | [25-student-deleted-successfully.png](screenshots/25-student-deleted-successfully.png) | Record removed after Confirm Delete (`404` verified) |
| 26 | [26-loading-state.png](screenshots/26-loading-state.png) | `MatProgressSpinner` during delayed GET (CDP `Fetch`) |
| 27 | [27-backend-error-state.png](screenshots/27-backend-error-state.png) | Error banner on simulated backend outage (CDP `Fetch`) |
| 28 | [28-retry-successful.png](screenshots/28-retry-successful.png) | Full recovery (`12` rows) after Retry |
| 29 | [29-forms-comparison.png](screenshots/29-forms-comparison.png) | Template-Driven vs Reactive comparison route |
| 30 | [30-angular-learning-archive.png](screenshots/30-angular-learning-archive.png) | Lazy-loaded `/learning` archive |
| 31 | [31-optimized-student-profile.png](screenshots/31-optimized-student-profile.png) | Optimized `StudentComponent` (`student.css ≤ 4 kB`) |
| 32 | [32-mobile-dashboard.png](screenshots/32-mobile-dashboard.png) | Mobile `390×844` responsive dashboard |
| 33 | [33-mobile-sidebar.png](screenshots/33-mobile-sidebar.png) | Mobile `390×844` `MatSidenav` overlay drawer |
| 34 | [34-mobile-student-table.png](screenshots/34-mobile-student-table.png) | Mobile `390×844` scrollable `MatTable` |
| 35 | [35-mobile-registration-form.png](screenshots/35-mobile-registration-form.png) | Mobile `390×844` registration form |
| 36 | [36-production-build-results.png](screenshots/36-production-build-results.png) | Rendered production build (`0` errors, `0` warnings, `493.03 kB`) |
| 37 | [37-performance-comparison.png](screenshots/37-performance-comparison.png) | Rendered Day-33 vs Day-34 performance comparison |
| 38 | [38-automated-test-results.png](screenshots/38-automated-test-results.png) | Rendered Vitest suite (`30/30` files, `60/60` tests, `0` icon errors) |
| 39 | [39-postman-regression-results.png](screenshots/39-postman-regression-results.png) | Rendered Newman suite (`14/14` requests, `27/27` assertions) |
| 40 | [40-mysql-integrity-verification.png](screenshots/40-mysql-integrity-verification.png) | Rendered MySQL byte-exact baseline integrity verification |
