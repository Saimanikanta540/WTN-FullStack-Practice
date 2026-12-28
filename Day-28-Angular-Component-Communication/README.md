# Day 28 — Nested Components and Component Communication

Extends **Day-27-Angular-Directives-Pipes** inside `Day-28-Angular-Component-Communication` using actual **`@Input`**, **`@Output`**, and **`EventEmitter`** decorators (not signal-based `input()`/`output()`) for parent-to-child data flow, child-to-parent events, reusable `StudentCard` components, immutable parent-owned state updates, and indirect sibling coordination.

## Five Mandatory Wipro Exercises

| # | Exercise | Status | Key Implementation |
|---|---|---|---|
| 1 | Create `ParentComponent` and `ChildComponent` | Completed | [parent.ts](./src/app/components/parent/parent.ts), [child.ts](./src/app/components/child/child.ts) |
| 2 | Pass student data Parent → Child (`@Input`) | Completed | `@Input({ required: true }) student!: Student` + `title`, `selected`, `showAcademicDetails` |
| 3 | Emit selected student Child → Parent (`@Output` / `EventEmitter`) | Completed | `@Output() studentSelected = new EventEmitter<Student>()` |
| 4 | Reusable `StudentCard` component | Completed | [student-card.ts](./src/app/components/student-card/student-card.ts) (`studentSelected`, `statusChangeRequested`) |
| 5 | Display multiple student cards inside Parent | Completed | `@for` loop with `track student.studentId`, filters, search, reset & selection highlight |

## Communication Architecture

```mermaid
flowchart LR
  P["ParentComponent\n(owns students[], selectedStudentId, history[])"] -->|"@Input [student], [title], [selected], [showAcademicDetails]"| C["ChildComponent"]
  P -->|"@Input [student], [selected], [showAcademicDetails]"| SC["StudentCard (x5 via @for)"]
  C -->|"@Output (studentSelected)"| P
  SC -->|"@Output (studentSelected)"| P
  SC -->|"@Output (statusChangeRequested)"| P
```

| Feature | Purpose | Direction |
|---|---|---|
| `@Input` | Receive data | Parent to Child |
| `@Output` | Expose component events | Child to Parent |
| `EventEmitter` | Emit event values | Child to Parent |
| Property binding | Supply input values | Parent to Child |
| Event binding | Listen to emitted events | Child to Parent |

> **Why `@Input` is one-way & why children emit events:** `@Input` passes references/values strictly downward and does not provide automatic two-way binding. Emitting events (`statusChangeRequested`) lets the parent perform immutable updates (`this.students = this.students.map(...)`) so sibling panels (`ChildComponent`, summary cards, details panel) stay synchronized without stale references or hidden mutations.

## Code Snippets

### ChildComponent ([child.ts](./src/app/components/child/child.ts))
```ts
@Input({ required: true }) student!: Student;
@Input() title = 'Child Component View';
@Input() selected = false;
@Input() showAcademicDetails = true;
@Output() studentSelected = new EventEmitter<Student>();

selectStudent(): void {
  this.studentSelected.emit(this.student);
}
```

### Immutable Parent Status Update ([parent.ts](./src/app/components/parent/parent.ts))
```ts
this.students = this.students.map((student) => {
  if (student.studentId !== studentId) return student;
  updatedStudent = { ...student, active: !student.active };
  return updatedStudent;
});
```

## Selection Behavior Under Filters
`ParentComponent` stores `selectedStudentId` (rather than an object reference) and derives `selectedStudent` dynamically. When filters hide the currently selected card, that student **remains selected** and the details panel displays an explicit notice explaining that filters are hiding their card.

## Verified Versions

- **Angular:** `21.2.28` · **Angular CLI:** `21.2.34` · **Node.js:** `v24.14.0` · **npm:** `11.5.2` · **TypeScript:** `5.9.3` · **Vitest:** `4.1.12`

## Installation & Execution

```powershell
cd Day-28-Angular-Component-Communication
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port 4200
```

## Verification Results

- **Production build (`ng build --configuration=production`):** Exit `0` — `283.87 kB` raw / `71.63 kB` transfer (`5.127s`, [build-output.txt](./results/build-output.txt)). Inherited non-blocking warning: `student.css` `6.28 kB` vs `4.00 kB` warning budget; zero warnings on `parent`, `child`, or `student-card`.
- **Vitest + TestBed (`ng test --watch=false`):** **11/11 test files, 29/29 tests passed** (`5.86s`, [test-results.txt](./results/test-results.txt)).
- **Live Browser E2E (`http://localhost:4200`):** **19/19 checks passed**, **`0` console errors**, **`0` exceptions** ([browser-verification.json](./results/browser-verification.json)) — parent selector updates child (`Rahul Varma`), child emits selection (`counter=1`), card selection (`Arjun` → `Priya`), immutable status toggle (`active=3`, `details=Inactive`), global academic visibility toggle (`0` → `5`), filters (`CSE=3`, search=`1`, `EEE=0`, reset=`5`), clear selection, reset statuses (`4`), clear history.
- **Responsive layout:** `overflow=false` at `1440px` (`1425/1425`), `1024px` (`1009/1009`), `768px` (`753/753`), `390px` (`390/390`).

## Screenshot Index (30 Fresh PNGs)

> Browser screenshots (`01`–`28`) are live Chrome captures; `29`–`30` are verbatim CLI build/test captures rendered in headless Chrome.

[01-angular-application-running](./screenshots/01-angular-application-running.png) · [02-complete-dashboard](./screenshots/02-complete-dashboard.png) · [03-parent-component](./screenshots/03-parent-component.png) · [04-child-component](./screenshots/04-child-component.png) · [05-parent-to-child-input](./screenshots/05-parent-to-child-input.png) · [06-parent-input-updated](./screenshots/06-parent-input-updated.png) · [07-child-to-parent-output](./screenshots/07-child-to-parent-output.png) · [08-event-emitter-result](./screenshots/08-event-emitter-result.png) · [09-reusable-student-card](./screenshots/09-reusable-student-card.png) · [10-all-five-student-cards](./screenshots/10-all-five-student-cards.png) · [11-arjun-selected](./screenshots/11-arjun-selected.png) · [12-priya-selected](./screenshots/12-priya-selected.png) · [13-selected-card-highlight](./screenshots/13-selected-card-highlight.png) · [14-selected-student-details](./screenshots/14-selected-student-details.png) · [15-selection-counter](./screenshots/15-selection-counter.png) · [16-communication-history](./screenshots/16-communication-history.png) · [17-status-change-request](./screenshots/17-status-change-request.png) · [18-parent-status-updated](./screenshots/18-parent-status-updated.png) · [19-academic-details-hidden](./screenshots/19-academic-details-hidden.png) · [20-academic-details-visible](./screenshots/20-academic-details-visible.png) · [21-department-filter](./screenshots/21-department-filter.png) · [22-student-search](./screenshots/22-student-search.png) · [23-empty-filter-results](./screenshots/23-empty-filter-results.png) · [24-reset-filters](./screenshots/24-reset-filters.png) · [25-clear-selection](./screenshots/25-clear-selection.png) · [26-reset-student-statuses](./screenshots/26-reset-student-statuses.png) · [27-clear-communication-history](./screenshots/27-clear-communication-history.png) · [28-responsive-mobile](./screenshots/28-responsive-mobile.png) · [29-production-build](./screenshots/29-production-build.png) · [30-automated-test-results](./screenshots/30-automated-test-results.png)

## Known Limitations

- State resides strictly in component memory and resets on browser reload.
- Inherited `student.css` from Day-26 emits a non-blocking `4 kB` style budget warning (`6.28 kB` total).
- Angular services, lifecycle hooks, routing, and Reactive Forms are deferred to later days. Day-29 was not started.
