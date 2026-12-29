# Day 34 — Baseline Audit (Verified Against Day-33 Reports)

**Audit date:** 2026-12-29  
**Baseline project:** `Day-33-Angular-Material` (read-only; unmodified)  
**Target project:** `Day-34-Angular-Mini-Project`  
**Backend:** `Day-04-Exception-Handling` (`http://localhost:8000`, unmodified)  
**Database:** MySQL 8.0 `studentdb` (`students` and `departments`)

---

## 1. Verified Day-33 Metrics

All figures below were verified directly against the saved files in `Day-33-Angular-Material/results/`:

| Metric | Verified Day-33 Value | Source File |
|---|---|---|
| Initial raw bundle size | `603.89 kB` | `build-output.txt` |
| Initial estimated transfer size | `145.05 kB` | `build-output.txt` |
| `initial` warning budget | `500.00 kB` (exceeded by `103.89 kB`) | `angular.json`, `build-output.txt` |
| `learning` lazy chunk | `115.72 kB` raw / `25.51 kB` transfer | `build-output.txt` |
| `student-management` lazy chunk | `97.03 kB` raw / `21.50 kB` transfer | `build-output.txt` |
| `template-driven-form` lazy chunk | `11.33 kB` raw / `3.22 kB` transfer | `build-output.txt` |
| `reactive-form` lazy chunk | `11.17 kB` raw / `3.25 kB` transfer | `build-output.txt` |
| `student-edit` lazy chunk | `8.89 kB` raw / `2.79 kB` transfer | `build-output.txt` |
| `home` lazy chunk | `7.54 kB` raw / `2.28 kB` transfer | `build-output.txt` |
| `student-details` lazy chunk | `7.30 kB` raw / `2.44 kB` transfer | `build-output.txt` |
| `forms-comparison` lazy chunk | `4.82 kB` raw / `1.60 kB` transfer | `build-output.txt` |
| `not-found` lazy chunk | `1.19 kB` raw / `571 bytes` transfer | `build-output.txt` |
| `styles.css` (initial CSS chunk) | `30.34 kB` raw / `5.25 kB` transfer | `build-output.txt` |
| Component CSS warning (`student.css`) | `6.28 kB` (exceeded `4.00 kB` budget by `2.28 kB`) | `build-output.txt` |
| Production build duration | `56.285 s` (exit code `0`) | `build-output.txt` |
| Build warnings | `2` (`initial` bundle budget, `student.css` budget) | `build-output.txt` |
| Automated test files | `29/29` passed | `test-results.txt` |
| Automated tests | `55/55` passed (`15.53 s`, `maxWorkers: 2`) | `test-results.txt` |
| Newman / Postman requests | `10/10` executed, `0` failed | `newman-output.txt` |
| Newman / Postman assertions | `16/16` passed, `0` failed (`14.6 s`) | `newman-output.txt` |
| Live browser verification checks | `49/49` passed, `0` console errors, `0` page exceptions | `browser-verification.json` |
| Screenshots captured | `50` PNGs (`01`–`44` live browser, `45`–`50` rendered reports) | `screenshots/` |
| Baseline MySQL `students` count | `12` rows (`IDs: 1, 2, 4, 5, 7, 8, 9, 11, 12, 14, 15, 17`) | Verified live on 2026-12-29 |
| Baseline MySQL `departments` count | `4` rows (`IDs: 1, 2, 4, 5`) | Verified live on 2026-12-29 |
| Temporary records remaining | `0` | `mysql-cleanup-verification.txt` |

---

## 2. Identified Issues & Proposed Day-34 Improvements

| # | Issue Identified in Day-33 | Root Cause | Proposed Day-34 Resolution |
|---|---|---|---|
| 1 | `initial` bundle exceeds `500 kB` budget (`603.89 kB`) | Eager `Dashboard` route + root `App` shell eagerly importing Angular Material modules (`MatSidenav`, `MatToolbar`, `MatList`, `MatCard`, `MatProgressSpinner`, `MatIcon`, `MatButton`, CDK Layout) plus `HttpClient` | Run `--stats-json` bundle audit to measure exact module contributions. Make `dashboard` lazy-loaded alongside the other feature routes (while keeping `/` redirecting to `/dashboard`), trim any unused imports, and verify actual measured savings honestly. Do **not** raise the `500 kB` budget. |
| 2 | Inherited `student.css` exceeds `4 kB` budget (`6.28 kB`) | Contains unused selectors (`.syntax-tag`, `.bindings-grid`, `.field-input--readonly`, `.section-heading`, `.binding-demo-card h4`, `.demo-list`) and redundant rules / verbose formatting duplicating shared design tokens | Remove genuinely unused CSS selectors, simplify duplicate declarations using existing `:root` custom properties, and preserve exact visual layout **without** moving component CSS into global `styles.css` or raising the `4 kB` budget. |
| 3 | Isolated component tests emit `Error retrieving icon` stderr | `registerEduManageIcons()` used a module-level `let registered = false;` boolean instead of tracking per `MatIconRegistry` instance, AND isolated component tests did not initialize icon registration | Refactor `material-icons.ts` to use `WeakSet<MatIconRegistry>` + provide `provideEduManageIcons()` via `provideAppInitializer()`, and register icons cleanly in component specs that render `<mat-icon svgIcon="...">` — zero console suppression. |
| 4 | Vitest default parallel workers OOM under low free RAM (~2.4 GB free) | Angular CLI spawns multiple parallel JSDOM workers simultaneously | Commit `vitest-lowmem.config.mjs` (`maxWorkers: 2`, `testTimeout: 15000`) inside Day-34 and add `test:ci` and `build:production` scripts to `package.json`. |
| 5 | Browser verification scripts lived in `D:\.dev-cache\temp` | Not versioned inside the project folder | Create reusable `scripts/verify-browser.mjs` and `scripts/run-verification.ps1` with configurable URLs, CDK v21 `mat-option` handling, full baseline snapshot diffing, and safe cleanup. |
| 6 | Minor code quality duplication in `student.ts` and `student-details` | `StudentComponent` duplicated `calculateStudentGrade()`; unused `marksErrorMessage` getter and `onDepartmentChange()` handler remained; `App` highlighted both `Register Student` and `Reactive Form` on `/forms/reactive` | Reuse `calculateStudentGrade()` from `student.model.ts`, remove unused dead members, add `[routerLinkActiveOptions]="{ exact: true }"` / distinguish `Register Student` from `Reactive Form` cleanly, and audit all components/services in `results/code-review.md`. |
| 7 | Postman suite can verify stricter edge cases | Day-33 tested `10` requests; prompt asks for `14` distinct validation & CRUD requests | Extend collection to `14` requests covering invalid email, missing required field, marks `< 0`, marks `> 100`, `GET Updated Student`, and `GET Deleted Student` (`404`). |
| 8 | Expanded regression test coverage needed | Edge cases (last-page deletion, `0` marks, whitespace name, invalid dept, failed submit value preservation, icon registration, timer cleanup) | Add focused, non-redundant Vitest regression tests without weakening assertions. |
| 9 | Missing evaluation, viva, and demonstration docs | Day-33 only had `README.md` | Author `documentation/EVALUATION.md`, `documentation/VIVA_QUESTIONS.md` (30+ Q&As), and `documentation/DEMONSTRATION.md`. |
