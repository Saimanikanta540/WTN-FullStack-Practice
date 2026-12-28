# Day 30 — Angular Services and Dependency Injection

An independent Angular 21 standalone application extending **EduManage Angular** (Day 29 foundation) to centralize student data and validated CRUD business logic inside a root-provided **`StudentService`** powered by Angular signals and computed signals. Demonstrates both **constructor injection** (`StudentComponent`) and **`inject()`** (`StudentManagement`, `StudentSummary`, `DiDemo`) sharing a single root singleton instance.

## Objectives & Five Mandatory Wipro Exercises

| # | Wipro Exercise | Implementation | Status |
|---|---|---|---|
| 1 | Create `StudentService` | `@Injectable({ providedIn: 'root' }) export class StudentService` with private writable `signal`, public read-only computed signals, and validation | Complete |
| 2 | Move student data from `StudentComponent` to `StudentService` | `StudentComponent` removed its owned copy and reads/updates the shared service selection | Complete |
| 3 | Inject `StudentService` into `StudentComponent` | Classic constructor injection: `constructor(readonly studentService: StudentService) {}` | Complete |
| 4 | Implement all 5 CRUD methods | `getStudents()`, `getStudentById()`, `addStudent()`, `updateStudent()`, `deleteStudent()` plus `resetStudents()`, `getStudentsByDepartment()`, `searchStudents()` | Complete |
| 5 | Understand and demonstrate dependency injection | `DiDemo` proves identical `ROOT-SVC-1` instance ID across `StudentComponent`, `StudentManagement`, `StudentSummary`, and `DiDemo`, with synchronized UI updates | Complete |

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

## Services, Separation of Concerns & Dependency Injection

- **Why Services?** Separating data storage, validation, and business rules out of UI components keeps templates focused on presentation, prevents duplicated state across sibling components, and makes logic easy to test in isolation.
- **`@Injectable({ providedIn: 'root' })`:** Registers `StudentService` in Angular's root injector as an application-wide singleton (and allows tree-shaking if unused).
- **Root-level vs. Component-level Providers:**
  - *Root-level (`providedIn: 'root'`)* shares **one** service instance across the entire app — used here so `StudentSummary`, `StudentManagement`, `DiDemo`, and `StudentComponent` always stay synchronized.
  - *Component-level (`providers: [StudentService]`)* creates a **new** isolated instance per component subtree. Intentionally **not** used here so no component drifts out of sync.
- **Constructor Injection vs. `inject()`:**
  - `StudentComponent` demonstrates classic **constructor injection**: `constructor(readonly studentService: StudentService) {}`.
  - `StudentManagement`, `StudentSummary`, and `DiDemo` demonstrate Angular's functional **`inject()`** API: `readonly studentService = inject(StudentService);`.
  - Both resolve the exact same root singleton instance (`ROOT-SVC-1`).
- **Easier Testing:** Tests can inject the real service via `TestBed.inject(StudentService)` or supply a mock provider (`{ provide: StudentService, useValue: mockService }`) without editing component code.

## Architecture Diagram

```mermaid
flowchart TD
  ROOT["Angular Root Injector<br/>@Injectable({ providedIn: 'root' })"] --> SVC["StudentService (ROOT-SVC-1)<br/>private studentsState = signal(...)<br/>computed totals + validated CRUD"]
  SVC -->|"inject(StudentService)"| SUM["StudentSummary<br/>(Reactive Computed Cards)"]
  SVC -->|"inject(StudentService)"| MGMT["StudentManagement<br/>(Lookup, Filters, Table, Actions)"]
  SVC -->|"inject(StudentService)"| DI["DiDemo<br/>(Shared Instance Proof)"]
  SVC -->|"constructor injection"| SC["StudentComponent<br/>(Profile & Two-Way Editing)"]
  MGMT -->|"defensive copy @Input / @Output"| ED["StudentEditor<br/>(Add & Edit Mode)"]
```

## Five Mandatory CRUD Methods

| Method | Operation | Behavior & Protection |
|---|---|---|
| `getStudents()` | Retrieve all students | Returns defensive shallow copies (`studentsState().map(s => ({ ...s }))`) |
| `getStudentById(id)` | Retrieve one student | Returns a defensive copy or `undefined` when missing / invalid |
| `addStudent(student)` | Create a student | Normalizes & validates all fields, rejects duplicate IDs, appends immutably |
| `updateStudent(id, updates)` | Modify a student | Preserves original `studentId`, validates merged complete record, updates immutably |
| `deleteStudent(id)` | Remove a student | Deletes only matching ID, clears selection if deleted, returns `true`/`false` |

Additional helper methods: `resetStudents()`, `selectStudent(id)`, `getStudentsByDepartment(department)`, `searchStudents(query)`.

## Key Implementation Snippets

### Reactive Signal State & Computed Statistics (`src/app/services/student.ts`)

```ts
@Injectable({ providedIn: 'root' })
export class StudentService {
  readonly instanceId = `ROOT-SVC-${nextServiceInstanceId++}`;

  private readonly studentsState = signal<readonly Student[]>(
    SAMPLE_STUDENTS.map((s) => ({ ...s })),
  );

  readonly students = computed<readonly Student[]>(() =>
    this.studentsState().map((s) => ({ ...s })),
  );

  readonly totalStudents = computed(() => this.studentsState().length);
  readonly activeStudents = computed(() => this.studentsState().filter((s) => s.active).length);
  readonly inactiveStudents = computed(() => this.studentsState().filter((s) => !s.active).length);
  readonly departmentCount = computed(() => new Set(this.studentsState().map((s) => s.department)).size);
  readonly averageMarks = computed(() => {
    const list = this.studentsState();
    if (list.length === 0) return '0.00';
    return (list.reduce((acc, s) => acc + s.marks, 0) / list.length).toFixed(2);
  });
}
```

### Constructor Injection (`src/app/components/student/student.ts`)

```ts
constructor(readonly studentService: StudentService) {}
```

### Functional `inject()` (`student-management.ts`, `student-summary.ts`, `di-demo.ts`)

```ts
readonly studentService = inject(StudentService);
```

### Service-Level Validation Rules

Every `addStudent()` and `updateStudent()` call validates and throws a typed `StudentServiceError` (leaving existing state untouched) when:
- `studentId` is not a positive integer or is duplicated on create
- `studentName` is empty after trimming
- `department` is outside `CSE`, `ECE`, `IT`, `EEE`, `Mechanical`, `Civil`
- `email` fails basic email format validation
- `marks` is non-finite or outside `0..100`
- `courseFee` is non-finite or negative
- `enrollmentDate` is not a valid calendar date
- `active` is not a boolean

## Preparing for Day 31 (`HttpClient` & REST APIs)

Because all active components call `StudentService` rather than managing arrays directly, Day 31 can swap the internal signal-backed array inside `StudentService` for `HttpClient` calls (`GET`, `POST`, `PUT`, `DELETE`) against Spring Boot REST endpoints with minimal changes to `StudentSummary`, `StudentManagement`, `DiDemo`, or `StudentComponent`.

## Project Structure

```text
Day-30-Angular-Services-DI/
├── public/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   ├── home/
│   │   │   ├── student/                  (Refactored: constructor DI)
│   │   │   ├── student-management/       (CRUD toolbar, lookup, filters, table)
│   │   │   ├── student-editor/           (Add & Edit mode with read-only ID)
│   │   │   ├── student-summary/          (Reactive computed stats)
│   │   │   ├── di-demo/                  (Shared singleton & DI comparison)
│   │   │   ├── student-card/             (Day 28 archive)
│   │   │   ├── parent/ & child/          (Day 28 archive)
│   │   │   ├── student-list/             (Day 27 archive)
│   │   │   ├── directives-demo/          (Day 27 archive)
│   │   │   ├── pipes-demo/               (Day 27 archive)
│   │   │   └── lifecycle-*/              (Day 29 archive, mounted on demand)
│   │   ├── services/
│   │   │   ├── student.ts                (Root StudentService)
│   │   │   └── student.spec.ts           (Unit tests)
│   │   ├── models/
│   │   │   ├── student.model.ts
│   │   │   └── lifecycle-event.model.ts
│   │   ├── data/
│   │   │   └── students.ts
│   │   ├── app.ts
│   │   ├── app.html
│   │   └── app.spec.ts
│   ├── main.ts
│   ├── index.html
│   └── styles.css
├── screenshots/                          (30 verified PNG screenshots)
├── results/                              (UTF-8 build, test, console & browser JSON reports)
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Setup, Build & Testing Commands

```powershell
# Install dependencies deterministically
npm ci

# Start development server (http://localhost:4200/)
npx ng serve --port 4200

# Production build
npx ng build --configuration=production

# Run automated Vitest unit & integration tests
npx ng test --watch=false
```

## Actual Verification Results

- **Production build (`ng build --configuration=production`):** Exit code `0`, initial bundle `380.91 kB` (`91.63 kB` estimated transfer) in `14.099 s`. Only warning is the inherited Day-26 `student.css` (`6.28 kB` vs `4.00 kB` budget). Log: [`results/build-output.txt`](results/build-output.txt).
- **Automated tests (`ng test --watch=false`):** Exit code `0`, **`19/19` test files, `48/48` tests passed** in `19.18 s`. Includes `StudentService` unit tests, shared root singleton verification, mock provider DI test, full CRUD integration test, empty-state safety, and Day 26–29 regressions. Log: [`results/test-results.txt`](results/test-results.txt).
- **Live browser verification (`http://localhost:4200/`):** **`23/23` checks passed**, **`0` console errors**, **`0` page exceptions**, shared `ROOT-SVC-1` verified across all four active components, and zero horizontal overflow across `1440px`, `1024px`, `768px`, and `390px`. Reports: [`results/browser-verification.json`](results/browser-verification.json) and [`results/browser-console.txt`](results/browser-console.txt).

## Screenshot Index (30 Genuine Screenshots)

> Screenshots `01`–`28` are direct live headless Chrome captures of `http://localhost:4200/` using CDP page-absolute clipping. Screenshots `29` and `30` are clearly labelled HTML viewer renders of the genuine UTF-8 logs in `results/`.

| # | Filename | Description | Capture Type |
|---|---|---|---|
| 01 | `screenshots/01-angular-application-running.png` | EduManage Angular Day 30 running at `http://localhost:4200/` | Live browser |
| 02 | `screenshots/02-complete-student-dashboard.png` | Reactive `StudentSummary` dashboard cards (`5 / 4 / 1 / 3 / 86.40 / 5 / 0`) | Live browser |
| 03 | `screenshots/03-initial-student-records.png` | Initial 5 fictional student records inside `StudentManagement` | Live browser |
| 04 | `screenshots/04-student-service-di-demo.png` | `DiDemo` showing `ROOT-SVC-1`, DI comparison, and provider table | Live browser |
| 05 | `screenshots/05-shared-service-state.png` | Refactored `StudentComponent` consuming shared `ROOT-SVC-1` | Live browser |
| 06 | `screenshots/06-get-all-students.png` | Full `StudentManagement` console backed by `getStudents()` | Live browser |
| 07 | `screenshots/07-get-student-by-id.png` | Successful lookup for existing ID `101` (`Arjun Kumar`) | Live browser |
| 08 | `screenshots/08-student-not-found.png` | Missing lookup for ID `999` (`undefined`) | Live browser |
| 09 | `screenshots/09-add-student-editor.png` | Add Student editor filled with `106` Sneha Reddy | Live browser |
| 10 | `screenshots/10-student-created-successfully.png` | Student table displaying newly created student `106` | Live browser |
| 11 | `screenshots/11-reactive-summary-after-add.png` | Reactive summary auto-updated (`Total: 6`, `Active: 5`) | Live browser |
| 12 | `screenshots/12-duplicate-student-validation.png` | Duplicate ID `106` rejected by `StudentService` | Live browser |
| 13 | `screenshots/13-invalid-email-validation.png` | Invalid email rejected by `StudentService` | Live browser |
| 14 | `screenshots/14-invalid-marks-validation.png` | Out-of-range marks (`150`) rejected by `StudentService` | Live browser |
| 15 | `screenshots/15-student-details.png` | Selected student details panel showing `#106 Sneha Reddy` | Live browser |
| 16 | `screenshots/16-edit-student-editor.png` | Edit Student editor with read-only ID (`95` marks, `CSE`) | Live browser |
| 17 | `screenshots/17-student-updated-successfully.png` | Table updated after saving student `106` (`95`, `CSE`, `A+`) | Live browser |
| 18 | `screenshots/18-shared-state-after-update.png` | `DiDemo` reflecting updated shared state automatically | Live browser |
| 19 | `screenshots/19-delete-confirmation.png` | Accessible inline delete confirmation dialog for `#106` | Live browser |
| 20 | `screenshots/20-delete-cancelled.png` | Student `106` preserved after cancelling deletion | Live browser |
| 21 | `screenshots/21-student-deleted-successfully.png` | Student `106` removed after confirming deletion | Live browser |
| 22 | `screenshots/22-reactive-summary-after-delete.png` | Reactive summary returned to `Total: 5`, `Active: 4` | Live browser |
| 23 | `screenshots/23-student-status-updated.png` | Status toggle updated `Active` count from `4` to `3` | Live browser |
| 24 | `screenshots/24-department-filter.png` | Department filter (`CSE` = `3` matching rows) | Live browser |
| 25 | `screenshots/25-student-search.png` | Case-insensitive search (`priya` = `1` row) | Live browser |
| 26 | `screenshots/26-empty-student-results.png` | Empty-state message when `EEE` filter matches `0` records | Live browser |
| 27 | `screenshots/27-reset-sample-data.png` | `Reset Sample Data` restoring original 5 records (`avg: 86.40`) | Live browser |
| 28 | `screenshots/28-responsive-mobile.png` | Responsive mobile viewport (`390×844`, zero overflow) | Live browser |
| 29 | `screenshots/29-production-build.png` | Production build output (`380.91 kB`, exit `0`) | Rendered UTF-8 log |
| 30 | `screenshots/30-automated-test-results.png` | Automated Vitest test results (`19/19` files, `48/48` passed) | Rendered UTF-8 log |

## Concepts Learned

- Structuring Angular services with `@Injectable({ providedIn: 'root' })` for single-source-of-truth state.
- Sharing state across decoupled components with both constructor injection and `inject()`.
- Protecting internal service state with private writable signals, read-only computed signals, and defensive copies.
- Implementing validated, immutable CRUD operations with typed errors (`StudentServiceError`).
- Swapping real services with mock providers in Vitest component unit tests.

## Known Limitations

- All student records exist **only in memory** and reset to the 5 fictional records on a full browser page refresh (no `localStorage`, backend REST API, or `HttpClient` yet per Day-30 scope).
- The Day-29 Lifecycle Dashboard is collapsed behind an on-demand toggle in the archive section so it does not run background timers or console logs during normal Day-30 CRUD usage.
- Inherited Day-26 `student.css` triggers a non-blocking budget warning (`6.28 kB` vs `4.00 kB`).
- Screenshots `29` and `30` are rendered HTML views of captured UTF-8 logs rather than native OS terminal screenshots.
