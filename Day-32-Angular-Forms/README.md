# Day 32 — Angular Forms (Template-Driven & Reactive)

An independent full-stack Angular 21 application extending **EduManage Angular** (Day 31 foundation) with **both Template-Driven Forms and Reactive Forms**, all six Angular validations, live department loading from `GET /departments`, reactive student editing (`PUT /students/{id}`), a **lazy-loaded `/learning` archive** (resolving the Day-31 500 kB initial bundle warning), and real persistence against the unmodified Spring Boot **`Day-04-Exception-Handling`** backend and MySQL **`studentdb`**.

## Objectives & Five Mandatory Wipro Exercises

| # | Wipro Exercise | Implementation | Status |
|---|---|---|---|
| 1 | Student Registration Form using Template-Driven Forms | `TemplateDrivenForm` (`FormsModule`, `ngForm`, `ngModel`, template refs, `NgForm.resetForm()`) | Complete |
| 2 | Implement Reactive Forms | `ReactiveForm` + refactored `StudentEdit` (`ReactiveFormsModule`, `FormBuilder`, `FormGroup`, `Validators`, `setValue`, `patchValue`, `valueChanges`, `statusChanges`) | Complete |
| 3 | Add validations (Required, MinLength, Email, Pattern, Min, Max) | Implemented in both Template-Driven & Reactive forms (zero marks treated as valid; whitespace-only rejected) | Complete |
| 4 | Display validation messages | Accessible field-specific messages with `aria-invalid`, `aria-describedby`, error borders, and backend error alerts | Complete |
| 5 | Submit form data to Spring Boot REST API | Both forms POST to `/api/students` (proxied to `http://localhost:8000/students`) and persist in MySQL `studentdb.students` | Complete |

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
| Database | MySQL `8.0` (`studentdb` — `students` & `departments`) |

## Routes

| Route | Component / Action | Purpose |
|---|---|---|
| `/` | Redirect → `/home` | Default landing route |
| `/home` | `Home` | Overview, form flow & live backend connectivity check |
| `/students` | `StudentManagement` | Live MySQL directory, summary stats, search, filter, delete |
| `/students/:id` | `StudentDetails` | Dynamic student profile |
| `/students/:id/edit` | `StudentEdit` | **Reactive Form** student edit (`patchValue`, `Reset Changes`, `PUT`) |
| `/add-student` | Redirect → `/forms/template-driven` | Default registration route |
| `/forms/template-driven` | `TemplateDrivenForm` | Template-driven registration (`FormsModule`) |
| `/forms/reactive` | `ReactiveForm` | Reactive registration (`ReactiveFormsModule`) |
| `/forms/comparison` | `FormsComparison` | Side-by-side comparison table & code snippets |
| `/learning` | **Lazy-loaded** `Learning` | Isolated Days 26–30 sandbox (`115.67 kB` lazy chunk) |
| `**` | `NotFound` | `404 — Page Not Found` |

## Form Submission & Validation Flow

```mermaid
flowchart LR
  U["User Input"] --> AF["Angular Form<br/>(Template-Driven / Reactive)"]
  AF --> CV["Client-Side Validation<br/>(Required, MinLength, Pattern, Email, Min, Max)"]
  CV --> SVC["StudentService<br/>(HttpClient)"]
  SVC --> P["Dev Proxy<br/>(/api → :8000)"]
  P --> SB["Spring Boot @Valid<br/>(StudentRequest)"]
  SB --> JPA["Spring Data JPA"]
  JPA --> DB[("MySQL 8.0<br/>studentdb.students")]
  DB --> RES["API Response<br/>(201 / 200 / 400 / 409)"]
  RES --> UI["Success or Error Message"]
```

## Why Frontend Validation Cannot Replace Backend Validation
- Client-side validation improves UX immediately by preventing obvious mistakes and unnecessary network round trips.
- However, callers can bypass the browser (e.g., via Postman or `curl`). Therefore Spring Boot Bean Validation (`@NotBlank`, `@Email`, `@DecimalMin`, `@DecimalMax`), duplicate-email checks (`409 Conflict`), and MySQL constraints remain authoritative.

### Frontend vs. Backend Validation Comparison
| Rule | Angular Forms (Client) | `Day-04` Spring Boot (Server) |
|---|---|---|
| `studentName` required | Yes (`required` + whitespace trim) | Yes (`@NotBlank`) |
| `studentName` minlength (`3`) | Yes (`minlength="3"` / trimmed) | Not enforced server-side |
| `studentName` pattern (Unicode letters) | Yes (`STUDENT_NAME_PATTERN`) | Not enforced server-side |
| `department` required on create | Yes (`required` + valid loaded ID) | Optional on backend (`null` allowed) |
| `email` required & format | Yes (`required` + `email`) | Yes (`@NotBlank`, `@Email`) |
| `email` uniqueness | Verified on submit via API | Yes (`409 Conflict`: `Email is already registered`) |
| `marks` range (`0..100`) | Yes (`min="0"`, `max="100"`, `0` valid) | Yes (`@NotNull`, `@DecimalMin(0.0)`, `@DecimalMax(100.0)`) |

## Angular Form Control States
- **`valid` / `invalid`**: Whether all attached validators currently pass.
- **`pristine` / `dirty`**: Whether the user has modified the control's value.
- **`touched` / `untouched`**: Whether the user has focused and blurred the control (or submit called `markAllAsTouched()`).
- **`submitted`**: Whether form submission has been attempted.
- **`pending`**: Applies only when **async validators** are running (not ordinary HTTP form submissions; HTTP progress is tracked separately with the `submitting` signal).

## Template-Driven vs. Reactive Forms

| Feature | Template-Driven | Reactive |
|---|---|---|
| Module | `FormsModule` | `ReactiveFormsModule` |
| Form definition | HTML template | TypeScript class |
| Binding | `[(ngModel)]` | `formControlName` |
| Form object | `NgForm` | `FormGroup` / `FormControl` |
| Validation | Template directives | `Validators.*` + custom `ValidatorFn` |
| Data updates | Two-way binding | Explicit (`setValue()`, `patchValue()`) |
| Observability | Implicit template refs | `valueChanges` & `statusChanges` streams |
| Unit testing | Template-dependent | Direct model-level testing |
| Best suited for | Simple forms | Complex, dynamic, multi-step forms |

### `setValue()` vs. `patchValue()`
- **`setValue()`** requires a complete object matching **every** control in the `FormGroup` (used in `loadDemoValues()`).
- **`patchValue()`** updates only the provided subset of controls (used when tweaking `marks: 92` and when populating `StudentEdit` from `GET /students/{id}`).

## Setup, Build & Execution Commands

### 1. Start Spring Boot Backend (Unmodified `Day-04-Exception-Handling`)
```powershell
cd ..\Day-04-Exception-Handling
.\mvnw.cmd spring-boot:run -DskipTests
```
Runs at `http://localhost:8000` using MySQL `studentdb` (`DB_USERNAME` defaults to `root`, `DB_PASSWORD` supplied via environment variable).

### 2. Run Angular Frontend (`Day-32-Angular-Forms`)
```powershell
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port 4200 --proxy-config proxy.conf.json
```

### 3. Run Postman / Newman Collection
```powershell
npx --yes newman run postman\Day-32-Angular-Forms.postman_collection.json -r "cli,json" --reporter-json-export results\newman-report.json
```

## Actual Verification Results

- **Production build (`ng build --configuration=production`):** **Exit `0`**, initial bundle **`441.12 kB`** (`107.09 kB` transfer) in `17.223 s` — **down from `506.94 kB` in Day 31** thanks to lazy-loading `/learning` (`115.67 kB` lazy chunk). Zero initial-bundle warning! Only remaining warning is inherited Day-26 `student.css` (`6.28 kB` vs `4.00 kB`). Log: [`results/build-output.txt`](results/build-output.txt).
- **Automated Vitest tests (`ng test --watch=false`):** **Exit `0`**, **`27/27` files, `55/55` tests passed** in `15.62 s`. Log: [`results/test-results.txt`](results/test-results.txt).
- **Newman Postman suite:** **Exit `0`**, **`12/12` requests, `23/23` assertions, `0` failed** (`2.5 s`). Covers `GET /departments`, `GET /students`, `400` validation (`bad email`, `blank name`, `-5`, `120`, invalid `PUT`), `201` create, `409` duplicate email, `200` `GET`/`PUT`, and `204` `DELETE`. Log: [`results/newman-output.txt`](results/newman-output.txt).
- **Live browser E2E (`:4200` → `:8000` → MySQL `studentdb`):** **`29/29` checks** executed against real backend & MySQL (with CDP interception disclosed for delayed loading spinner and simulated `status 0` network refusal). Report: [`results/browser-verification.json`](results/browser-verification.json).
- **MySQL cleanup verified:** Both temporary test rows (`aarav.td.day32@example.test`, `meera.demo.day32@example.test`) deleted; **`0` remaining**, exact **`12` baseline records** preserved.

## Screenshot Index (43 Genuine Screenshots)

> Screenshots `01`–`34` and `41` are direct live headless Chrome captures of `http://localhost:4200/`. Screenshots `35`–`40`, `42`, and `43` are clearly labelled rendered views of genuine Newman, MySQL CLI, build, and Vitest outputs in `results/`.

| # | Filename | Description |
|---|---|---|
| 01 | `screenshots/01-angular-application-running.png` | Home route with live `Connected` badge |
| 02 | `screenshots/02-forms-overview.png` | Angular Forms overview & comparison page |
| 03 | `screenshots/03-template-driven-form.png` | Empty Template-Driven Registration Form |
| 04 | `screenshots/04-template-driven-required-validation.png` | TD required validation errors on submit |
| 05 | `screenshots/05-template-driven-minlength-validation.png` | TD `minlength="3"` validation error |
| 06 | `screenshots/06-template-driven-pattern-validation.png` | TD `pattern` validation error |
| 07 | `screenshots/07-template-driven-email-validation.png` | TD `email` format validation error |
| 08 | `screenshots/08-template-driven-min-validation.png` | TD minimum marks (`< 0`) validation error |
| 09 | `screenshots/09-template-driven-max-validation.png` | TD maximum marks (`> 100`) validation error |
| 10 | `screenshots/10-template-driven-valid-form.png` | TD valid form ready to submit |
| 11 | `screenshots/11-template-driven-registration-success.png` | TD registration success with generated ID |
| 12 | `screenshots/12-template-driven-reset.png` | TD reset via `NgForm.resetForm()` |
| 13 | `screenshots/13-reactive-form.png` | Empty Reactive Registration Form |
| 14 | `screenshots/14-reactive-required-validation.png` | RF required validation errors on submit |
| 15 | `screenshots/15-reactive-minlength-validation.png` | RF `minlength` validation error |
| 16 | `screenshots/16-reactive-pattern-validation.png` | RF `pattern` validation error |
| 17 | `screenshots/17-reactive-email-validation.png` | RF `email` validation error |
| 18 | `screenshots/18-reactive-min-validation.png` | RF minimum marks (`< 0`) error |
| 19 | `screenshots/19-reactive-max-validation.png` | RF maximum marks (`> 100`) error |
| 20 | `screenshots/20-reactive-demo-values.png` | RF `Load Demo Values` (`setValue` + `patchValue`) |
| 21 | `screenshots/21-reactive-form-status.png` | RF live status panel (`VALID`, `valueChanges`, transitions) |
| 22 | `screenshots/22-reactive-valid-form.png` | RF valid form ready to submit |
| 23 | `screenshots/23-reactive-registration-success.png` | RF registration success with generated ID |
| 24 | `screenshots/24-reactive-reset.png` | RF reset via `FormGroup.reset()` |
| 25 | `screenshots/25-backend-department-options.png` | Dropdown populated from live `GET /departments` |
| 26 | `screenshots/26-submission-loading-state.png` | Submit button spinner while `POST` is pending |
| 27 | `screenshots/27-duplicate-email-error.png` | Real backend `409 Conflict` (`Email is already registered`) |
| 28 | `screenshots/28-backend-connection-error.png` | Simulated connection refusal (`status 0`) |
| 29 | `screenshots/29-reactive-edit-form.png` | Reactive edit form populated via `patchValue()` |
| 30 | `screenshots/30-edit-validation-error.png` | Reactive edit validation error (`> 100` marks) |
| 31 | `screenshots/31-student-updated-successfully.png` | Updated student persisted via `PUT` |
| 32 | `screenshots/32-reset-changes.png` | `Reset Changes` restoring loaded `92` marks |
| 33 | `screenshots/33-forms-comparison.png` | Template-Driven vs. Reactive comparison & snippets |
| 34 | `screenshots/34-student-list-after-registration.png` | Student directory showing both new rows (`14` total) |
| 35 | `screenshots/35-postman-validation-results.png` | Newman validation results (`400` / `409`) |
| 36 | `screenshots/36-postman-registration-results.png` | Newman CRUD lifecycle (`200` / `201` / `204`) |
| 37 | `screenshots/37-mysql-template-driven-record.png` | MySQL `SELECT` for Template-Driven record |
| 38 | `screenshots/38-mysql-reactive-form-record.png` | MySQL `SELECT` for Reactive Form record |
| 39 | `screenshots/39-mysql-updated-record.png` | MySQL `SELECT` after Reactive Edit `PUT` |
| 40 | `screenshots/40-mysql-cleanup-verification.png` | MySQL `COUNT(*)` confirming `0` temp rows & `12` restored |
| 41 | `screenshots/41-responsive-mobile.png` | Mobile layout (`390×844`, zero horizontal overflow) |
| 42 | `screenshots/42-production-build.png` | Production build (`441.12 kB` initial, lazy `learning` chunk) |
| 43 | `screenshots/43-automated-test-results.png` | Vitest suite (`27/27` files, `55/55` passed) |

## Known Limitations
- Submission loading (`26-submission-loading-state.png`) and connection failure (`28-backend-connection-error.png`) used controlled CDP `Fetch` interception so the live backend stayed up cleanly.
- Screenshots `35`–`40`, `42`, and `43` are rendered UTF-8 report views rather than native OS terminal/GUI captures.
- Inherited Day-26 `student.css` retains a non-blocking budget warning (`6.28 kB` vs `4.00 kB`); budget untouched.
- `Day-04` backend enforces `@NotBlank`, `@Email`, and `0..100` marks, but does **not** enforce frontend-specific `minlength="3"` or Unicode name `pattern` rules.
