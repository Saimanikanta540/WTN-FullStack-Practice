# Day 34 — Evaluation & Requirement Traceability (`EduManage`)

> **Notice:** Self-assessment figures below are evidence-based estimates prepared for Wipro TalentNext practical evaluation. Official marks are awarded solely by the evaluator.

---

## 1. Wipro Practical Evaluation Criteria (Self-Assessment)

| Criterion | Max Marks | Self-Assessment | Supporting Evidence |
|---|---:|---:|---|
| Program implementation | 4 | Evidence complete (`4/4` target) | Complete Angular 21 + Material 21 app covering Days 25–33 (`src/app/components/`, `services/`, `models/`, `utils/`) connected to unmodified `Day-04-Exception-Handling` + MySQL `studentdb` |
| Successful execution | 2 | Evidence complete (`2/2` target) | Zero-warning production build (`493.03 kB` initial), `30/30` Vitest files / `60/60` tests, `14/14` Postman requests, full live Chrome CRUD + MySQL integrity verification |
| Output and screenshots | 1 | Evidence complete (`1/1` target) | `40` verified PNGs inside `screenshots/` (`01`–`35` live browser, `36`–`40` rendered reports from actual saved UTF-8 logs) |
| Understanding and explanation | 2 | Ready for viva (`2/2` target) | `README.md`, `documentation/VIVA_QUESTIONS.md` (32 Q&As), `documentation/DEMONSTRATION.md`, `results/baseline-audit.md`, `results/performance-comparison.md`, `results/code-review.md` |
| GitHub submission | 1 | **Pending** | Project has **not** been committed or pushed yet (awaiting explicit user approval) |
| **Total** | **10** | **9 / 10 ready (1 pending push)** | — |

---

## 2. Requirement Traceability Matrix (Days 25–33 → Day-34 Final)

| Day | Requirement | Implementation Location | Verification Method | Actual Result / Reference |
|---|---|---|---|---|
| 25 | Angular CLI, standalone components, Header/Home/Student/Footer | `src/app/app.ts`, `components/home/`, `components/student/`, `components/header/`, `components/footer/` | Unit tests + build | Preserved & lazy-loaded (`/home`, `/learning`); `header`/`home`/`footer`/`student` specs pass |
| 26 | Interpolation, property binding, event binding, `ngModel`, Student Profile | `src/app/components/student/` (`student.html`, `student.ts`, `student.css`) | Unit test + browser screenshot | Verified under `/learning`; `student.css` optimized under `4 kB` (`31-optimized-student-profile.png`) |
| 27 | `@if`, `@for`, `@switch`, `ngClass`/`ngStyle`, built-in pipes (`UpperCase`, `LowerCase`, `Date`, `Currency`, `Decimal`), dept filter | `components/directives-demo/`, `components/pipes-demo/`, `components/student-list/` | Unit tests + `/learning` | Preserved in `/learning` (`30-angular-learning-archive.png`) |
| 28 | Parent–Child communication via `@Input`, `@Output`, `EventEmitter`, reusable `StudentCard` | `components/parent/`, `components/child/`, `components/student-card/` | Unit tests (`parent.spec.ts`, `child.spec.ts`, `student-card.spec.ts`) | All specs pass under `/learning` |
| 29 | All 8 Angular lifecycle hooks (`ngOnChanges`..`ngOnDestroy`) with real `ng-content` & `ViewChild` | `components/lifecycle-dashboard/`, `lifecycle-demo/`, `lifecycle-student-list/` | Unit tests (`lifecycle-*.spec.ts`) | All specs pass; timers/resources cleaned up on destroy |
| 30 | Injectable `StudentService`, root DI, constructor injection & `inject()`, signals | `services/demo-student.ts`, `services/student.ts`, `components/student/`, `components/di-demo/` | Unit tests (`student.spec.ts`, `di-demo.spec.ts`) | Singleton DI & live HTTP service verified |
| 31 | Routing (`RouterLink`, `RouterLinkActive`, `RouterOutlet`), dynamic `/students/:id`, `HttpClient` CRUD, loading/error states | `app.routes.ts`, `components/student-details/`, `services/student.ts`, `proxy.conf.json` | Live browser + Vitest + Postman | Dynamic ID, refresh persistence, 404, invalid ID, loading spinner, error & retry verified |
| 32 | Template-Driven Forms, Reactive Forms, validators (`required`, `minLength`, `email`, `pattern`, `min`/`max`), reactive edit | `components/template-driven-form/`, `reactive-form/`, `student-edit/`, `forms-comparison/` | Live browser + Vitest + Postman | Both forms + edit verified (`13`–`22`, `29`); `0` marks accepted; invalid POSTs blocked |
| 33 | Angular Material 21 (`MatToolbar`, `MatSidenav`, `MatTable`, `MatPaginator`, `MatSort`, `MatFormField`, `MatInput`, `MatButton`, `MatDialog`) | `app.html`, `dashboard/`, `student-management/`, `delete-student-dialog/`, all forms & details | Live browser + Vitest + build | All 9 components + `MatCard`, `MatSelect`, `MatSnackBar`, `MatProgressSpinner` verified |
| 34 | Bundle optimization (`≤ 500 kB`), `student.css` (`≤ 4 kB`), icon warning fix, `test:ci`, reproducible `scripts/`, 14-req Postman, docs | `app.ts`, `app.routes.ts`, `student.css`, `material-icons.ts`, `vitest-lowmem.config.mjs`, `scripts/`, `documentation/` | Build, Vitest, Newman, Chrome, MySQL | `493.03 kB` initial (`-18.36%`), `0` build warnings, `0` icon errors, `30/30` files (`60/60` tests) |
