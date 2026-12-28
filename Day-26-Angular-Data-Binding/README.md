# Day 26 — Angular Components and Data Binding

Interactive Student Profile extending **Day-25-Angular-CLI** to demonstrate all four core Angular data binding mechanisms using standalone components, `FormsModule`, `[(ngModel)]`, strict TypeScript, and **Vitest + TestBed**.

## Six Mandatory Wipro Exercises

| # | Exercise | Status | Key Implementation |
|---|---|---|---|
| 1 | Create `StudentComponent` | Completed | [student.ts](./src/app/components/student/student.ts), [student.model.ts](./src/app/models/student.model.ts) |
| 2 | Implement interpolation (`{{ }}`) | Completed | Profile overview & live Interpolation Reference card |
| 3 | Implement property binding (`[ ]`) | Completed | `[src]`, `[alt]`, `[value]`, `[disabled]`, `[title]`, `<progress [value]>` |
| 4 | Implement event binding (`( )`) | Completed | `(click)`, `(input)`, `(change)` handlers (counter, status, visibility, probe) |
| 5 | Implement two-way binding (`[(ngModel)]`) | Completed | Interactive profile editor using `FormsModule` (name, email, dept, marks, active) |
| 6 | Create complete Student Profile page | Completed | Live overview, academic performance, editor, events & binding reference cards |

## Data Binding Comparison

| Binding | Syntax | Direction |
|---|---|---|
| Interpolation | `{{ value }}` | Component to View |
| Property binding | `[property]="value"` | Component to View |
| Event binding | `(event)="method()"` | View to Component |
| Two-way binding | `[(ngModel)]="value"` | Both directions |

> **Concept note:** `[(ngModel)]="student.studentName"` is syntactic sugar combining property binding (`[ngModel]`) and event binding (`(ngModelChange)`).

## Implementation Examples

### Typed Student Model ([student.model.ts](./src/app/models/student.model.ts))
```ts
export interface Student {
  studentId: number;
  studentName: string;
  department: string;
  email: string;
  marks: number;
  active: boolean;
}
```

### Property & Event Binding ([student.html](./src/app/components/student/student.html))
```html
<img [src]="profileImage" [alt]="student.studentName" />
<button [disabled]="!student.active" [title]="actionButtonTitle" (click)="viewAcademicDetails()">
  View Academic Details
</button>
<progress [value]="safeProgressValue" max="100"></progress>
```

### Two-Way Binding with `FormsModule`
```html
<input [(ngModel)]="student.studentName" name="studentName" />
<select [(ngModel)]="student.department" name="department" (change)="onDepartmentChange($event)">
  @for (dept of departments; track dept) {
    <option [value]="dept">{{ dept }}</option>
  }
</select>
```

### Grading Rules (Decimal-Safe)
- `90–100`: `A+` · `80–<90`: `A` · `70–<80`: `B` · `60–<70`: `C` · `40–<60`: `D` · `<40`: `F`
- Pass threshold: **`40`** marks. Empty, `NaN`, or out-of-range values display `Invalid` / `Invalid Marks` with an inline validation alert and safe `0` progress value (never `NaN`).

### Profile Reset
Clicking **Reset Profile** restores a fresh copy (`{ ...INITIAL_STUDENT }`) so `INITIAL_STUDENT` is never mutated, resets counter/events/visibility, and synchronizes all `ngModel` inputs immediately.

## Verified Versions

- **Angular:** `21.2.28` · **Angular CLI:** `21.2.34`
- **Node.js:** `v24.14.0` · **npm:** `11.5.2`
- **TypeScript:** `5.9.3` · **Vitest:** `4.1.12`

## Project Structure

```text
Day-26-Angular-Data-Binding/
├── public/
│   ├── edumanage-mark.svg
│   └── student-avatar.svg
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   ├── home/
│   │   │   └── student/        # student.ts, student.html, student.css, student.spec.ts
│   │   ├── models/student.model.ts
│   │   ├── app.ts / app.html / app.css / app.spec.ts
│   ├── main.ts / index.html / styles.css
├── results/                    # build-output.txt, test-results.txt, browser-verification.json
├── screenshots/                # 21 fresh PNGs
└── README.md
```

## Installation & Execution

```powershell
cd Day-26-Angular-Data-Binding
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port 4200
```

## Actual Verification Results

- **Production build (`ng build --configuration=production`):** Exit `0` — `193.93 kB` raw / `52.51 kB` transfer (`4.524s`, [build-output.txt](./results/build-output.txt)). Minor non-blocking style budget warning: `student.css` is `6.28 kB` vs `4.00 kB` warning limit (well below `8.00 kB` error limit).
- **Vitest + TestBed (`ng test --watch=false`):** **5/5 test files, 12/12 tests passed** (`3.80s`, [test-results.txt](./results/test-results.txt)).
- **Live Browser E2E (`http://localhost:4200`):** **18/18 checks passed**, **`0` console errors**, **`0` exceptions** ([browser-verification.json](./results/browser-verification.json)).
- **Responsive layouts:** `overflow=false` at **`1440px`**, **`1024px`**, **`768px`**, and **`390px`**.

## Screenshot Index (21 Fresh PNGs)

> Browser screenshots (`01`–`19`) are live Chrome captures of `http://localhost:4200`. CLI screenshots (`20`–`21`) are genuine verbatim build/test captures rendered in headless Chrome.

| # | File | Description |
|---|---|---|
| 1 | [01-angular-application-running.png](./screenshots/01-angular-application-running.png) | Running Day-26 Angular app |
| 2 | [02-student-profile-initial.png](./screenshots/02-student-profile-initial.png) | Initial Arjun Kumar profile card |
| 3 | [03-interpolation-demo.png](./screenshots/03-interpolation-demo.png) | Live Interpolation reference card |
| 4 | [04-property-binding-demo.png](./screenshots/04-property-binding-demo.png) | Live Property Binding reference card |
| 5 | [05-active-button-enabled.png](./screenshots/05-active-button-enabled.png) | Enabled button clicked showing confirmation |
| 6 | [06-inactive-button-disabled.png](./screenshots/06-inactive-button-disabled.png) | Inactive status disabling action button |
| 7 | [07-event-binding-demo.png](./screenshots/07-event-binding-demo.png) | Event binding controls card |
| 8 | [08-counter-increment.png](./screenshots/08-counter-increment.png) | Counter incremented + `(input)` probe |
| 9 | [09-counter-reset.png](./screenshots/09-counter-reset.png) | Counter reset back to `0` |
| 10 | [10-academic-details-hidden.png](./screenshots/10-academic-details-hidden.png) | Academic details toggled hidden |
| 11 | [11-two-way-binding-demo.png](./screenshots/11-two-way-binding-demo.png) | Two-way `[(ngModel)]` editor |
| 12 | [12-student-name-updated.png](./screenshots/12-student-name-updated.png) | Profile updated to Ananya Reddy |
| 13 | [13-department-updated.png](./screenshots/13-department-updated.png) | Department updated to ECE |
| 14 | [14-marks-and-grade-updated.png](./screenshots/14-marks-and-grade-updated.png) | Marks `75` → Grade `B` |
| 15 | [15-pass-status.png](./screenshots/15-pass-status.png) | Boundary marks `40` → `D` / `PASS` |
| 16 | [16-fail-status.png](./screenshots/16-fail-status.png) | Boundary marks `35` → `F` / `FAIL` |
| 17 | [17-invalid-marks-handling.png](./screenshots/17-invalid-marks-handling.png) | Out-of-range marks `150` validation |
| 18 | [18-profile-reset.png](./screenshots/18-profile-reset.png) | Reset restored Arjun Kumar (`92/100`) |
| 19 | [19-responsive-mobile.png](./screenshots/19-responsive-mobile.png) | Mobile layout (`390px`, zero overflow) |
| 20 | [20-production-build.png](./screenshots/20-production-build.png) | Production build output |
| 21 | [21-automated-test-results.png](./screenshots/21-automated-test-results.png) | Vitest test results (`5/5` files, `12/12` tests) |

## Known Limitations

- Profile edits exist strictly in component memory and reset on full browser refresh (no backend/localStorage persistence).
- `student.css` triggers a non-blocking `4 kB` style budget warning (`6.28 kB` total, well below the `8 kB` error limit).
- Angular Router, services, directives/pipes deep dives, and Reactive Forms are intentionally deferred to later days.
