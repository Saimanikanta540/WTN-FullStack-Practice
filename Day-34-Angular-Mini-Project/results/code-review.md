# Day 34 — Code Quality, Security & Accessibility Review

**Scope:** Complete review of `Day-34-Angular-Mini-Project/src/` (components, services, models, routing, forms, Material dialogs, styling, and tests).

---

## 1. Issues Found & Resolved

| # | Area | Finding in Day-33 | Day-34 Resolution | Verification |
|---|---|---|---|---|
| 1 | Bundle / Imports | `src/app/app.ts` imported barrel modules (`MatListModule`, `MatToolbarModule`, `MatSidenavModule`, `MatButtonModule`, `MatIconModule`); `MatListModule` pulled `48.90 kB` of `@angular/forms` into the initial bundle | Switched to selective standalone imports and semantic `<nav>` links in `app.html` | `initial` dropped `603.89 kB` → `493.03 kB` (`-18.36%`, 0 warnings) |
| 2 | Routing | `Dashboard` was eagerly loaded in `app.routes.ts` | Lazy-loaded `Dashboard` via `loadComponent` while keeping `/` redirect | Verified in `build-output.txt` (`dashboard` lazy chunk `8.12 kB`) |
| 3 | Navigation UX | Both `Register Student` and `Reactive Form` highlighted active simultaneously on `/forms/reactive` | Removed duplicate sidebar entry; each route has exactly one highlighted nav item (`Dashboard`, `Students`, `Template-Driven Form`, `Reactive Form`, `Forms Comparison`, `Learning Archive`) | Checked in live browser verification |
| 4 | Icon Registry | `registerEduManageIcons()` used a module-level `let registered = false;` flag, causing isolated `TestBed` registries to miss icons and emit `Error retrieving icon` stderr | Refactored to `WeakSet<MatIconRegistry>` + `provideEduManageIcons()` (`provideAppInitializer()`) and registered in Material specs | `0` icon retrieval errors across all `30` test files + dedicated `material-icons.spec.ts` |
| 5 | Pagination Edge Case | Deleting the final row on the last page of `MatTable` could leave `pageIndex` pointing past `maxPageIndex` | Added `clampPaginatorPage()` in `StudentManagement` called after reload & non-reset filter updates | Verified via regression test & live table check |
| 6 | Duplicate Logic & Dead Code | `StudentComponent` duplicated `calculateStudentGrade()` and retained unused `marksErrorMessage` getter and `onDepartmentChange()` method | Reused `calculateStudentGrade()` from `student.model.ts` and deleted dead members | Verified via `learning` chunk shrinkage & unit tests |
| 7 | Component CSS Budget | `student.css` exceeded `4.00 kB` warning budget (`6.28 kB`) due to unused selectors and duplicated card/button/eyebrow rules | Removed dead selectors and reused existing `d27-*` primitives in `student.html` | `0` CSS warnings in production build |
| 8 | Automated Test Stability | Default Vitest parallel workers hit V8 OOM under ~2.4 GB free RAM | Added `vitest-lowmem.config.mjs` (`maxWorkers: 2`, `testTimeout: 15000`) and `npm run test:ci` | Reproducible run with zero worker crashes |
| 9 | Reproducible Verification | Browser verification scripts lived in `D:\.dev-cache\temp` | Moved into `scripts/verify-browser.mjs` and `scripts/run-verification.ps1` with configurable URLs and field-by-field MySQL baseline diff | Executed directly from repo folder |

---

## 2. Frontend vs Backend Validation Differences

| Field | Frontend Validation (Angular) | Backend Validation (`Day-04-Exception-Handling`) |
|---|---|---|
| `studentName` | Required, non-whitespace, `minlength(3)`, Unicode letters/spaces/`.`/`'`/`-` pattern | `@NotBlank` (non-empty) |
| `email` | Required, Angular `email` format validator | `@NotBlank`, `@Email`, unique case-insensitive (`409 Conflict`) |
| `marks` | Required, numeric, `min(0)`, `max(100)` (`0` and `100` accepted) | `@NotNull`, `@DecimalMin("0.0")`, `@DecimalMax("100.0")` |
| `department` | Required on create forms; must match loaded MySQL department list (`allowedDepartmentValidator`); optional/nullable on edit | Optional (`null` allowed); unknown ID returns `404`/`400` |

> Frontend validation improves immediate UX and prevents unnecessary invalid requests, while backend validation enforces authoritative persistence integrity even if requests bypass the browser (verified via Postman).

---

## 3. Security & Configuration Review

- **No database credentials or secrets** exist anywhere under `Day-34-Angular-Mini-Project/src/`.
- **Safe SVG sanitization:** `bypassSecurityTrustHtml()` in `src/app/utils/material-icons.ts` is invoked **only** on static, compile-time constant SVG literals — never on user-provided or API-returned strings.
- **No unsafe `innerHTML` bindings** across application templates.
- **Friendly API error mapping:** `mapHttpError()` in `src/app/services/student.ts` returns sanitized user-facing messages with no stack traces.
- **Proxy note:** `proxy.conf.json` is strictly for local development (`ng serve`). Production deployments must serve the built bundle behind a reverse proxy or narrowly scoped origin-restricted CORS.
- **Educational scope notice:** EduManage has **no authentication/JWT** on the reused Day-04 standalone backend and is intended strictly as a local educational application — **not** a production-secured student records system.

---

## 4. Accessibility Checklist (Practical Review)

- Semantic landmarks: `<nav aria-label="Sidebar links">`, `<main>`, `<footer>`, `<mat-toolbar>`.
- Unique form labels via `<mat-label>` inside `<mat-form-field>` and native `<label for="...">` inside learning archive demos.
- Required-field indicators (`required` attributes + `*` visual marker via Material).
- Validation & error announcements via `<mat-error>` and `role="alert"` banners; registration confirmations via `role="status"` / `MatSnackBar`.
- Accessible icon-only buttons (`aria-label="Toggle navigation"`, `aria-label="View ..."`, `aria-label="Edit ..."`, `aria-label="Delete ..."`).
- Visible `:focus-visible` outlines on custom nav links and buttons.
- `MatDialog` built-in focus trap and Escape dismissal verified in live browser.
- Color palette uses high-contrast pairings (`#17263D` on `#FFFFFF`/`#F4F6FA`, `#FFFFFF` on `#17263D`/`#5276BD`, `#166534` on `#DCFCE7`, `#991B1B` on `#FEE2E2`).
- *Honest note:* Automated checks confirm practical accessibility hygiene; this is **not** a formal third-party WCAG 2.1 AA audit certification.
