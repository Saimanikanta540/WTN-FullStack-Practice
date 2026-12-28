# Day 27 — Angular Directives and Pipes

Extends **Day-26-Angular-Data-Binding** inside `Day-27-Angular-Directives-Pipes` with modern Angular built-in control flow (`@if`, `@for`, `@switch`), Angular 21 legacy directive compatibility verification, attribute directives (`ngClass`, `ngStyle`), five mandatory built-in pipes (`uppercase`, `lowercase`, `date`, `currency`, `number`) plus `slice` chaining, and a filterable Student Directory.

## Five Mandatory Wipro Exercises

| # | Exercise | Status | Key Implementation |
|---|---|---|---|
| 1 | Built-in control flow (`@if`, `@for`, `@switch`) | Completed | [student-list.html](./src/app/components/student-list/student-list.html), [directives-demo.html](./src/app/components/directives-demo/directives-demo.html) |
| 2 | Traditional directives (`*ngIf`, `*ngFor`, `*ngSwitch`) | Completed | Verified `@deprecated` in Angular `21.2.28`; comparison table in `DirectivesDemo` |
| 3 | Attribute directives (`ngClass`, `ngStyle`) | Completed | Dynamic status/performance classes & live marks progress bar colors |
| 4 | Built-in pipes (`UpperCase`, `LowerCase`, `Date`, `Currency`, `Decimal`) | Completed | [pipes-demo.ts](./src/app/components/pipes-demo/pipes-demo.ts) + `SlicePipe` chaining |
| 5 | Student List with department filtering | Completed | [student-list.ts](./src/app/components/student-list/student-list.ts) (dept, name/ID search, status, reset) |

## Feature Comparison

| Feature | Purpose |
|---|---|
| `@if` | Conditional rendering |
| `@for` | List rendering (with `track` & `@empty`) |
| `@switch` | Multiple conditional cases |
| `ngClass` | Dynamic CSS classes |
| `ngStyle` | Dynamic inline styles |
| Pipes | Transform displayed values without mutating source data |

## Angular 21 Compatibility Findings (Legacy Directives)

Inspected directly in `node_modules/@angular/common/types/_common_module-chunk.d.ts` (Angular **`21.2.28`**):
- **`NgIf` (`*ngIf`):** Still present (line `841`), marked **`@deprecated`** — *"Use the `@if` block instead. Intent to remove in a future major release."*
- **`NgForOf` (`*ngFor`):** Still present (line `640`), marked **`@deprecated`** — *"The `ngFor` directive is deprecated. Use the `@for` block instead."*
- **`NgSwitch` (`[ngSwitch]` / `*ngSwitchCase`):** Still present (line `1096`), superseded by `@switch`.

All executable templates in this project use modern built-in control flow; legacy syntax is shown strictly as documented historical reference.

## Verified Versions

- **Angular:** `21.2.28` · **Angular CLI:** `21.2.34` · **Node.js:** `v24.14.0` · **npm:** `11.5.2` · **TypeScript:** `5.9.3` · **Vitest:** `4.1.12`

## Code Snippets

### Modern `@for` / `@empty` & `ngStyle` ([student-list.html](./src/app/components/student-list/student-list.html))
```html
@for (student of filteredStudents; track student.studentId; let i = $index) {
  <tr>
    <td>{{ i + 1 }}</td>
    <td>{{ student.enrollmentDate | date:'dd MMM yyyy' }}</td>
    <td>{{ student.courseFee | currency:'INR':'symbol':'1.2-2' }}</td>
    <td>
      <div class="d27-progress-fill" [ngStyle]="{ 'width.%': student.marks, 'background-color': getMarksColor(student.marks) }"></div>
    </td>
  </tr>
} @empty {
  <tr><td colspan="9">No students found.</td></tr>
}
```

### Pipes & Chaining ([pipes-demo.html](./src/app/components/pipes-demo/pipes-demo.html))
```html
{{ pipeName | uppercase }}
{{ pipeName | lowercase }}
{{ pipeDate | date:'dd MMM yyyy' }}
{{ pipeFee | currency:'INR':'symbol':'1.2-2' }}
{{ pipeDecimal | number:'1.2-2' }}
{{ pipeName | uppercase | slice:0:10 }}
```

## Installation & Execution

```powershell
cd Day-27-Angular-Directives-Pipes
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port 4200
```

## Verification Results

- **Production build (`ng build --configuration=production`):** Exit `0` — `258.92 kB` raw / `67.05 kB` transfer (`4.958s`, [build-output.txt](./results/build-output.txt)). Inherited non-blocking warning: `student.css` `6.28 kB` vs `4.00 kB` warning budget (`8.00 kB` error limit); zero warnings on all new Day-27 components.
- **Vitest + TestBed (`ng test --watch=false`):** **8/8 test files, 20/20 tests passed** (`5.69s`, [test-results.txt](./results/test-results.txt)).
- **Live Browser E2E (`http://localhost:4200`):** **19/19 checks passed**, **`0` console errors**, **`0` exceptions** ([browser-verification.json](./results/browser-verification.json)) — average `86.40`, `CSE=3`, `ECE=1`, `IT=1`, `EEE=0` empty state, name/ID search, active (`4`)/inactive (`1`), combined filter, reset (`5`), `@switch`, `ngStyle` (`#dc2626`), interactive pipes (`PRIYA SHARMA`).
- **Responsive layout:** `overflow=false` at `1440px` (`1425/1425`), `1024px` (`1009/1009`), `768px` (`753/753`), `390px` (`390/390`).

## Screenshot Index (28 Fresh PNGs)

> Browser screenshots (`01`–`26`) are live Chrome captures; `27`–`28` are verbatim CLI build/test captures rendered in headless Chrome.

[01-angular-application-running](./screenshots/01-angular-application-running.png) · [02-complete-dashboard](./screenshots/02-complete-dashboard.png) · [03-student-list](./screenshots/03-student-list.png) · [04-cse-department-filter](./screenshots/04-cse-department-filter.png) · [05-ece-department-filter](./screenshots/05-ece-department-filter.png) · [06-it-department-filter](./screenshots/06-it-department-filter.png) · [07-empty-department-results](./screenshots/07-empty-department-results.png) · [08-student-name-search](./screenshots/08-student-name-search.png) · [09-student-id-search](./screenshots/09-student-id-search.png) · [10-active-status-filter](./screenshots/10-active-status-filter.png) · [11-inactive-status-filter](./screenshots/11-inactive-status-filter.png) · [12-combined-filters](./screenshots/12-combined-filters.png) · [13-reset-filters](./screenshots/13-reset-filters.png) · [14-if-control-flow](./screenshots/14-if-control-flow.png) · [15-for-control-flow](./screenshots/15-for-control-flow.png) · [16-switch-control-flow](./screenshots/16-switch-control-flow.png) · [17-traditional-directives-comparison](./screenshots/17-traditional-directives-comparison.png) · [18-ngclass-demo](./screenshots/18-ngclass-demo.png) · [19-ngstyle-demo](./screenshots/19-ngstyle-demo.png) · [20-uppercase-pipe](./screenshots/20-uppercase-pipe.png) · [21-lowercase-pipe](./screenshots/21-lowercase-pipe.png) · [22-date-pipe](./screenshots/22-date-pipe.png) · [23-currency-pipe](./screenshots/23-currency-pipe.png) · [24-decimal-pipe](./screenshots/24-decimal-pipe.png) · [25-interactive-pipes-demo](./screenshots/25-interactive-pipes-demo.png) · [26-responsive-mobile](./screenshots/26-responsive-mobile.png) · [27-production-build](./screenshots/27-production-build.png) · [28-automated-test-results](./screenshots/28-automated-test-results.png)

## Known Limitations

- Sample data lives strictly in memory and resets on browser reload (no backend/services/routing yet).
- Inherited `student.css` from Day-26 emits a non-blocking `4 kB` style budget warning (`6.28 kB` total).
- Angular services, dependency injection, routing, and Reactive Forms belong to subsequent days. Day-28 was not started.
