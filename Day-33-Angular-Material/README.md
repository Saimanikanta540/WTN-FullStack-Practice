# Day 33 — Angular Material & Full CRUD Admin Dashboard (`EduManage`)

Independent Angular 21 + Angular Material 21 project built on top of the Day-32 foundation (`Day-32-Angular-Forms`) and connected via the Angular development proxy (`/api` → `http://localhost:8000`) to the **unmodified** Spring Boot backend (`Day-04-Exception-Handling`) and MySQL `studentdb` database.

> **Scope note:** This directory completes **Day 33 only**. Previous exercises (`Day-01`–`Day-32`, `ESTATE`, `MOTOR`) and the `Day-04-Exception-Handling` backend were not modified. Day 34 polishing / capstone work has not been started.

---

## 1. Environment & Verified Versions

| Tool / Package | Version |
|---|---|
| Node.js | `24.14.0` |
| npm | `11.5.2` |
| Angular (`@angular/core`) | `21.2.28` (range `^21.2.0` in `package.json`) |
| Angular CLI (`@angular/cli`) | `21.2.34` |
| Angular Material (`@angular/material`) | `21.2.14` (`21.2` in `package.json`, installed without `--force` / `--legacy-peer-deps`) |
| Angular CDK (`@angular/cdk`) | `21.2.14` (`21.2` in `package.json`) |
| TypeScript | `5.9.3` |
| RxJS | `7.8.2` |
| Vitest | `4.1.12` |
| Spring Boot Backend (`Day-04-Exception-Handling`) | Java `21.0.5`, Spring Boot `4.2.1`, port `8000` |
| Database | MySQL `8.0` (`studentdb`: `students` and `departments`) |

All SVG icons (`menu`, `dashboard`, `people`, `person_add`, `description`, `bolt`, `compare`, `school`, `edit`, `delete`, `visibility`, `refresh`, `search`, `arrow_back`, `check`, `warning`, `close`) are registered locally offline in [`src/app/utils/material-icons.ts`](src/app/utils/material-icons.ts) via `MatIconRegistry` + `DomSanitizer` — no external icon/font CDN is required.

---

## 2. Architecture

```mermaid
flowchart LR
  Browser["Browser (http://localhost:4200)"] --> Shell["App Shell (MatToolbar + MatSidenav)"]
  Shell --> Dash["Dashboard (/dashboard)"]
  Shell --> Dir["Students Directory (/students)\nMatTable + MatPaginator + MatSort + MatDialog"]
  Shell --> Forms["Template-Driven & Reactive Forms\nMatFormField + MatInput + MatSelect"]
  Shell --> Det["Student Details (/students/:id)\n& Reactive Edit (/students/:id/edit)"]
  Dash & Dir & Forms & Det --> Svc["StudentService (HttpClient)"]
  Svc --> Proxy["Angular Dev Proxy\n/api/* -> http://localhost:8000/*"]
  Proxy --> API["Day-04 Spring Boot REST API\n(Unmodified, port 8000)"]
  API --> DB[("MySQL 8.0\nstudentdb (students, departments)")]
```

### Mandatory Wipro Exercises Completed

1. **Install Angular Material** — `@angular/material@21.2.14` and `@angular/cdk@21.2.14` configured with the M3 prebuilt theme (`azure-blue.css`) plus EduManage palette overrides (`#17263D` primary, `#5276BD` accent, `#F4F6FA` background, `#FFFFFF` surface) in `src/styles.css`.
2. **Implement 9 mandatory Material components in real workflows** (plus `MatCard`, `MatSelect`, `MatSnackBar`, `MatProgressSpinner`, `MatIcon`, `MatNavList`).
3. **Develop Student Management Dashboard** (`/dashboard`, default route from `/`) displaying live totals, department count, average marks, pass/fail breakdown, department distribution bars, and recent records.
4. **Integrate all CRUD REST APIs** (`GET /students`, `GET /students/{id}`, `POST /students`, `PUT /students/{id}`, `DELETE /students/{id}`, `GET /departments`) using real MySQL data.
5. **Complete the Angular mini-project** with responsive desktop/tablet/mobile navigation, production build, automated unit tests, Newman API verification, and 50 verified screenshots.

---

## 3. Angular Material Components Used

| Material Component | Where Used | Purpose |
|---|---|---|
| `MatToolbar` | `src/app/app.html` | Top bar with drawer toggle, dynamic page title, and live `API Connected` / `API Offline · Retry` indicator |
| `MatSidenav` / `MatSidenavContainer` | `src/app/app.html` | Persistent desktop `side` drawer and responsive mobile `over` drawer via CDK `BreakpointObserver` (`max-width: 960px`) |
| `MatTable` (`MatTableDataSource`) | `src/app/components/student-management/` | 8-column student directory (`ID`, `Name`, `Department`, `Email`, `Marks`, `Grade`, `Result`, `Actions`) with custom `*matNoDataRow` |
| `MatPaginator` | `src/app/components/student-management/` | **Client-side** pagination over `GET /api/students` with options `[5, 10, 25]` (default `5`), first/last buttons |
| `MatSort` | `src/app/components/student-management/` | **Client-side** sorting with custom `sortingDataAccessor` for numeric IDs/marks, nested department names, ranked grades, and PASS/FAIL |
| `MatFormField` | `student-management`, `template-driven-form`, `reactive-form`, `student-edit` | Outlined Material inputs with `<mat-label>`, `<mat-hint>`, and `<mat-error>` |
| `MatInput` | Same 4 components | Search filter and validated form inputs (`studentName`, `email`, `marks`, readonly `studentId`) |
| `MatButton` (`mat-flat-button`, `mat-stroked-button`, `mat-icon-button`) | Shell, Dashboard, Table, Forms, Dialog, Details | Primary, accent, danger, icon, and reset/cancel actions |
| `MatDialog` | `delete-student-dialog` + `student-management` / `student-details` | Confirmation dialog returning `false` on Cancel/Escape and `true` on Confirm Delete |
| `MatSelect` / `MatOption` | Search bar & all forms | Department selector, result filter, and form department dropdowns (CDK v21 top-layer popover overlays) |
| `MatSnackBar` | Registration, edit, delete, and error handlers | Transient feedback banners (e.g., `Student #58 updated successfully.`) |
| `MatCard` & `MatProgressSpinner` | Dashboard, Table, Details, Edit | Surface cards and indeterminate loading indicators |

> **Client-side pagination & sorting note:** Because `Day-04-Exception-Handling` exposes `GET /students` returning a JSON array (without server-side `page`/`size`/`sort` parameters), `MatPaginator` and `MatSort` operate client-side via `MatTableDataSource` over the live MySQL array returned by the API.

### Routes

| Route | Component | Loading |
|---|---|---|
| `/` | Redirects to `/dashboard` | — |
| `/dashboard` | `Dashboard` | Eager |
| `/home` | `Home` | Lazy |
| `/students` | `StudentManagement` | Lazy |
| `/students/:id` | `StudentDetails` | Lazy |
| `/students/:id/edit` | `StudentEdit` | Lazy |
| `/add-student` | Redirects to `/forms/reactive` | — |
| `/forms/template-driven` | `TemplateDrivenForm` | Lazy |
| `/forms/reactive` | `ReactiveForm` | Lazy |
| `/forms/comparison` | `FormsComparison` | Lazy |
| `/learning` | `Learning` (Days 25–30 archive) | Lazy |
| `**` | `NotFound` | Lazy |

---

## 4. Running Locally

### Prerequisites
- MySQL 8.0 running with `studentdb` and `DB_PASSWORD` set in the environment.
- Backend `Day-04-Exception-Handling` running on `http://localhost:8000` (`.\mvnw.cmd spring-boot:run -DskipTests`).

### Commands
```powershell
cd d:\WTN-FullStack-Practice\Day-33-Angular-Material
npm ci
npx ng serve --port 4200 --proxy-config proxy.conf.json
```
Open `http://localhost:4200/`.

### Build, Tests & Postman Collection
```powershell
# Production build
npx ng build --configuration=production

# Unit tests (Vitest)
npx ng test --watch=false

# Low-memory test option (2 workers if system RAM is constrained)
npx ng test --watch=false --runner-config=<vitest-config-with-maxWorkers-2>

# Postman / Newman API verification (Collection v2.1, baseUrl=http://localhost:8000)
npx --yes newman run "postman\Day-33-Angular-Material.postman_collection.json" -r "cli,json" --reporter-json-export "results\newman-report.json"
```

---

## 5. Verification Results (Actual Run Outputs)

### Production Build (`results/build-output.txt`)
- **Exit code:** `0` (`Application bundle generation complete. [56.285 seconds]`)
- **Initial total:** `603.89 kB` raw / `145.05 kB` estimated transfer
- **Lazy chunks:** `learning` (`115.72 kB`), `student-management` (`97.03 kB`), `template-driven-form` (`11.33 kB`), `reactive-form` (`11.17 kB`), `student-edit` (`8.89 kB`), `home` (`7.54 kB`), `student-details` (`7.30 kB`), `forms-comparison` (`4.82 kB`), `not-found` (`1.19 kB`), plus shared chunks
- **Non-blocking warnings:**
  - `initial` bundle (`603.89 kB`) exceeded the `500.00 kB` warning budget by `103.89 kB` due to eagerly loaded Angular Material 21 + CDK shell modules (`MatToolbar`, `MatSidenav`, `Dashboard`).
  - Inherited Day-26 `src/app/components/student/student.css` (`6.28 kB` vs `4.00 kB` warning budget).

### Automated Unit Tests — Vitest (`results/test-results.txt`)
- **Exit code:** `0` (`--runner-config` with `maxWorkers: 2` to avoid worker OOM under ~2.65 GB free RAM)
- **Test Files:** `29 passed (29)`
- **Tests:** `55 passed (55)`
- **Duration:** `15.53s`
- **Fix applied during verification:** Updated `student-management.spec.ts` to inject `MatDialog` from `fixture.debugElement.injector` (matching component-level `MatDialogModule` scope) and set a `15000ms` timeout on the initial Material table render test.
- **Note:** Unit tests that render `<mat-icon svgIcon="...">` in isolation log non-failing `Error retrieving icon` stderr messages because `registerEduManageIcons()` runs in the root `App` constructor at runtime.

### Postman / Newman CRUD Suite (`postman/Day-33-Angular-Material.postman_collection.json`, `results/newman-output.txt`)
- **Collection format:** Collection v2.1, 2 feature folders (`Reference & Read`, `CRUD & Validation Lifecycle`), collection variable `baseUrl=http://localhost:8000`, zero credentials/tokens
- **Result:** `10/10` requests executed, `10/10` test-scripts passed, `16/16` assertions passed, `0` failed (`14.6s`)
- **Temporary record:** `#53` created (`201`), fetched (`200`), invalid POST rejected (`400` with `fieldErrors`), duplicate email rejected (`409`), updated to `96` (`200`), invalid PUT rejected (`400`), deleted (`204`), confirmed missing (`404`).

### Live Browser Verification & MySQL Integrity (`results/browser-verification.json`)
- **Result:** **`49/49` checks passed**, **`50/50` screenshots captured**
- **Console errors / page exceptions:** `0` unexpected console errors, `0` uncaught exceptions
- **Responsive horizontal overflow:** `1440×900`: `-15px`, `1024×768`: `-15px`, `768×1024`: `0px`, `390×844`: `0px`
- **Real CRUD lifecycle tested:**
  - Template-Driven Material form created student `#57` (`Aarav Nair Material`, `aarav.td.day33@example.test`, `89`, `Computer Science`).
  - Reactive Material form (`Load Demo Values`) created student `#58` (`Divya Menon`, `divya.material.day33@example.test`, `94`, `Computer Science`).
  - Edit form updated `#58` marks from `94` → `98` (confirmed in MySQL).
  - Delete dialog verified Cancel, Escape dismissal, and Confirm Delete (`#58` removed via `DELETE /api/students/58`); `#57` cleaned up immediately afterward.
- **Simulated fault states (via CDP `Fetch`):** Verified `MatProgressSpinner` during delayed fetch, error banner on `ConnectionRefused`, and full recovery via Retry.
- **MySQL cleanup (`results/mysql-cleanup-verification.txt`):** Baseline `12` rows → Final `12` rows, **`0` temporary records remaining**.

---

## 6. Known Limitations & Notes

1. **Both `Register Student` and `Reactive Form` highlight simultaneously** in the sidebar when on `/forms/reactive` because both nav items target `/forms/reactive`.
2. **Angular CDK v21 overlay structure:** `MatSelect` renders `mat-option` elements inside the native popover top layer rather than `.cdk-overlay-container` when queried directly from automation scripts.
3. **Environment cache:** Development caches and temporary verification files were kept on `D:\.dev-cache\` due to limited `C:` drive disk space.
4. **Report PNGs vs Live Browser Captures:** Screenshots `01`–`44` are direct headless Chrome captures of `http://localhost:4200`. Screenshots `45`–`50` are rendered HTML views of actual saved UTF-8 CLI outputs (`newman-output.txt`, `mysql-*.txt`, `build-output.txt`, and `test-results.txt` with ANSI codes stripped and verbose stdout/stderr icon stack blocks collapsed for readability).

---

## 7. Screenshots Index (50 PNGs)

| # | File | Description |
|---|---|---|
| 01 | [01-angular-material-application.png](screenshots/01-angular-material-application.png) | Initial application shell loaded on `/dashboard` |
| 02 | [02-material-dashboard.png](screenshots/02-material-dashboard.png) | Full Student Management Dashboard view |
| 03 | [03-material-toolbar.png](screenshots/03-material-toolbar.png) | `MatToolbar` with menu toggle, title, and `API Connected` pill |
| 04 | [04-material-sidenav.png](screenshots/04-material-sidenav.png) | Desktop `MatSidenav` navigation drawer |
| 05 | [05-active-navigation.png](screenshots/05-active-navigation.png) | Active route highlighting in sidebar `mat-nav-list` |
| 06 | [06-dashboard-summary-cards.png](screenshots/06-dashboard-summary-cards.png) | Live summary cards (`12` students, `4` depts, `71.04` avg, `10` pass, `2` fail) |
| 07 | [07-department-distribution.png](screenshots/07-department-distribution.png) | Students by Department progress bar breakdown |
| 08 | [08-material-student-table.png](screenshots/08-material-student-table.png) | `MatTable` directory with default page size `5` |
| 09 | [09-material-paginator.png](screenshots/09-material-paginator.png) | `MatPaginator` control (`5 / 10 / 25`, first/last buttons) |
| 10 | [10-pagination-next-page.png](screenshots/10-pagination-next-page.png) | Paginator page 2 (`6 – 10 of 12`) |
| 11 | [11-pagination-page-size.png](screenshots/11-pagination-page-size.png) | Paginator page size changed to `10` rows |
| 12 | [12-sort-name-ascending.png](screenshots/12-sort-name-ascending.png) | `MatSort` by `studentName` ascending |
| 13 | [13-sort-name-descending.png](screenshots/13-sort-name-descending.png) | `MatSort` by `studentName` descending |
| 14 | [14-sort-marks.png](screenshots/14-sort-marks.png) | `MatSort` numeric sort on `marks` (`0, 0, 65, 72, 80, 80, 85.5, 86, 92, 92`) |
| 15 | [15-sort-department.png](screenshots/15-sort-department.png) | `MatSort` by nested `department` name |
| 16 | [16-material-search-field.png](screenshots/16-material-search-field.png) | Search + Department + Result Material filter bar |
| 17 | [17-student-search-results.png](screenshots/17-student-search-results.png) | Live table search results |
| 18 | [18-department-filter.png](screenshots/18-department-filter.png) | Department filter (`Computer Science`, `1 – 1 of 1`) |
| 19 | [19-result-filter.png](screenshots/19-result-filter.png) | Result filter (`Pass (≥40)`, `10` rows) |
| 20 | [20-combined-filters.png](screenshots/20-combined-filters.png) | Combined search + department + result filter |
| 21 | [21-empty-filter-results.png](screenshots/21-empty-filter-results.png) | `*matNoDataRow` empty filter results state |
| 22 | [22-clear-filters.png](screenshots/22-clear-filters.png) | Restored `12` rows after clicking Clear Filters |
| 23 | [23-material-template-driven-form.png](screenshots/23-material-template-driven-form.png) | Template-Driven registration form with Material fields |
| 24 | [24-material-reactive-form.png](screenshots/24-material-reactive-form.png) | Reactive registration form with live status chips |
| 25 | [25-material-form-field.png](screenshots/25-material-form-field.png) | Outlined `MatFormField` anatomy |
| 26 | [26-material-input-validation.png](screenshots/26-material-input-validation.png) | `mat-error` messages for invalid name, email, and marks |
| 27 | [27-material-department-select.png](screenshots/27-material-department-select.png) | Open `MatSelect` dropdown with live MySQL departments |
| 28 | [28-material-button-actions.png](screenshots/28-material-button-actions.png) | `MatButton` form actions (Register, Reset, Cancel) |
| 29 | [29-student-registration-success.png](screenshots/29-student-registration-success.png) | Registration success alert with generated server ID |
| 30 | [30-created-student-in-table.png](screenshots/30-created-student-in-table.png) | Newly created student `#58` (`Divya Menon`) inside `MatTable` |
| 31 | [31-material-student-details.png](screenshots/31-material-student-details.png) | Dynamic `/students/58` details card |
| 32 | [32-material-edit-form.png](screenshots/32-material-edit-form.png) | Pre-populated reactive edit form (`/students/58/edit`) |
| 33 | [33-student-update-success.png](screenshots/33-student-update-success.png) | Details view showing updated marks `98 / 100` |
| 34 | [34-material-delete-dialog.png](screenshots/34-material-delete-dialog.png) | `MatDialog` delete confirmation modal |
| 35 | [35-delete-dialog-cancelled.png](screenshots/35-delete-dialog-cancelled.png) | Record preserved after clicking Cancel |
| 36 | [36-student-delete-success.png](screenshots/36-student-delete-success.png) | Row removed after Confirm Delete |
| 37 | [37-material-snackbar.png](screenshots/37-material-snackbar.png) | `MatSnackBar` confirmation banner |
| 38 | [38-material-loading-spinner.png](screenshots/38-material-loading-spinner.png) | `MatProgressSpinner` during delayed API fetch |
| 39 | [39-backend-error-state.png](screenshots/39-backend-error-state.png) | Offline error alert on simulated backend failure |
| 40 | [40-retry-successful.png](screenshots/40-retry-successful.png) | Successful recovery (`12` rows) after Retry |
| 41 | [41-forms-comparison.png](screenshots/41-forms-comparison.png) | Template-Driven vs Reactive Forms comparison route |
| 42 | [42-mobile-sidebar.png](screenshots/42-mobile-sidebar.png) | Mobile `390×844` `MatSidenav` open in `over` mode |
| 43 | [43-responsive-mobile-dashboard.png](screenshots/43-responsive-mobile-dashboard.png) | Mobile `390×844` Dashboard layout |
| 44 | [44-responsive-mobile-table.png](screenshots/44-responsive-mobile-table.png) | Mobile `390×844` horizontally scrollable `MatTable` |
| 45 | [45-postman-crud-results.png](screenshots/45-postman-crud-results.png) | Rendered Newman/Postman report (`10/10` requests, `16/16` assertions) |
| 46 | [46-mysql-created-record.png](screenshots/46-mysql-created-record.png) | Rendered MySQL output confirming created rows `#57` & `#58` |
| 47 | [47-mysql-updated-record.png](screenshots/47-mysql-updated-record.png) | Rendered MySQL output confirming updated marks `98` on `#58` |
| 48 | [48-mysql-cleanup-verification.png](screenshots/48-mysql-cleanup-verification.png) | Rendered MySQL cleanup output (`12` baseline rows, `0` temp rows) |
| 49 | [49-production-build.png](screenshots/49-production-build.png) | Rendered Angular production build output (`603.89 kB` initial) |
| 50 | [50-automated-test-results.png](screenshots/50-automated-test-results.png) | Rendered Vitest output (`29/29` files, `55/55` tests passed) |
