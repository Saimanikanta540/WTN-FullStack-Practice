# Day 34 — Performance Comparison (Day-33 vs Day-34)

All numbers below are **actual measured outputs** from `ng build --configuration=production` saved in `Day-33-Angular-Material/results/build-output.txt` and `Day-34-Angular-Mini-Project/results/build-output.txt`. Build warning budgets (`initial: 500 kB`, `anyComponentStyle: 4 kB`) were **NOT** increased.

---

## 1. Bundle & Budget Comparison

| Metric | Day-33 Baseline | Day-34 Final | Change | % Change |
|---|---:|---:|---:|---:|
| **Initial raw bundle** | `603.89 kB` | **`493.03 kB`** | `-110.86 kB` | **`-18.36%`** |
| **Initial estimated transfer** | `145.05 kB` | **`124.45 kB`** | `-20.60 kB` | **`-14.20%`** |
| `main` entry chunk (raw) | `78.50 kB` | `42.21 kB` | `-36.29 kB` | `-46.23%` |
| `styles.css` initial CSS (raw) | `30.34 kB` | `30.37 kB` | `+0.03 kB` | `+0.10%` |
| `learning` lazy chunk (raw) | `115.72 kB` | `112.68 kB` | `-3.04 kB` | `-2.63%` |
| `student-management` lazy chunk (raw) | `97.03 kB` | `97.39 kB` | `+0.36 kB` | `+0.37%` |
| `template-driven-form` lazy chunk | `11.33 kB` | `11.37 kB` | `+0.04 kB` | `+0.35%` |
| `reactive-form` lazy chunk | `11.17 kB` | `11.20 kB` | `+0.03 kB` | `+0.27%` |
| `student-edit` lazy chunk | `8.89 kB` | `8.92 kB` | `+0.03 kB` | `+0.34%` |
| `dashboard` chunk loading | Eager (in initial) | Lazy (`8.12 kB`) | Moved out of initial | — |
| `student-details` lazy chunk | `7.30 kB` | `7.40 kB` | `+0.10 kB` | `+1.37%` |
| `home` lazy chunk | `7.54 kB` | `7.54 kB` | `0.00 kB` | `0.00%` |
| `forms-comparison` lazy chunk | `4.82 kB` | `4.82 kB` | `0.00 kB` | `0.00%` |
| `not-found` lazy chunk | `1.19 kB` | `1.19 kB` | `0.00 kB` | `0.00%` |
| `@angular/forms` chunk (`48.90 kB`) | Eager (in initial) | Lazy (`chunk-HCH6YYBQ.js`) | Moved out of initial | — |
| `student.css` budget (`4.00 kB`) | `6.28 kB` (WARN +2.28 kB) | **PASS (`≤ 4.00 kB`, 0 warnings)** | Resolved | — |
| `initial` budget (`500.00 kB`) | WARN (`+103.89 kB`) | **PASS (`-6.97 kB` under budget)** | Resolved | — |
| Production build warnings | **`2` warnings** | **`0` warnings** | `-2` | **`-100%`** |
| Production build duration | `56.285 s` | `4.199 s` (warm rebuild) | `-52.086 s` | — |

> *Honest timing note:* The Day-33 build (`56.285 s`) was a cold first build after installing Angular Material, while the Day-34 final build (`4.199 s`) was a warm incremental build after editing `student.html`/`student.css`. The first Day-34 build after `npm ci` took `16.748 s`.

---

## 2. Measured Root Causes & Applied Optimizations

Using `ng build --configuration=production --stats-json` (`dist/student-angular-app/stats.json`), the top initial packages before optimization were `@angular/core` (`147.5 kB`), `@angular/material` (`120.5 kB`), `@angular/router` (`74.1 kB`), **`@angular/forms` (`47.2 kB`)**, `@angular/cdk` (`45.5 kB`), and `@angular/common` (`43.8 kB`).

1. **Removed `MatListModule` barrel import from root `App` shell** (biggest win: **~`87.5 kB` initial reduction** combined with selective imports): `MatListModule` pulled in `MatSelectionList` (which implements `ControlValueAccessor` from `@angular/forms`), dragging `48.90 kB` of `@angular/forms` into the initial bundle even though the sidebar only contains `<a routerLink>` links. Replacing it with semantic `<nav class="d33-nav-list">` + selective `MatToolbar`, `MatSidenav`, `MatSidenavContainer`, `MatSidenavContent`, `MatIconButton`, `MatButton`, and `MatIcon` imports moved `@angular/forms` cleanly into lazy route chunks.
2. **Lazy-loaded `/dashboard` route** (**`23.36 kB` initial reduction** measured in build #1: `603.89 kB` → `580.53 kB`): Aligned `dashboard` with all other feature routes while keeping `/` redirecting to `/dashboard`.
3. **Eliminated duplicate CSS in `student.css`**: Removed unused selectors (`.bindings-grid`, `.field-input--readonly`, `.section-heading`, `.binding-demo-card h4`, `.demo-list`) and reused existing EduManage `d27-card`, `d27-eyebrow`, `d27-stat`, `d27-stat-label`, `d27-syntax`, and `d27-btn*` primitives inside `student.html`. Source size dropped from `6.28 kB` compiled warning down to `4,598 B` raw source (`≤ 4.00 kB` compiled, **0 warnings**).
4. **No compromises made**: Zero budget increases, zero disabled optimizations, all 9 mandatory Material components intact, and all learning archive demonstrations preserved.
