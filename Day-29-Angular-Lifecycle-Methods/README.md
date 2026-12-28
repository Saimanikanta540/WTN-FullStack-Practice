# Day 29 — Angular Lifecycle Methods

An independent Angular 21 standalone application extending **EduManage Angular** (Day 28 foundation) to demonstrate all **eight genuine Angular lifecycle methods**, real `SimpleChanges` tracking with immutable updates, content projection (`<ng-content>` / `@ContentChild`), view initialization (`@ViewChild`), RxJS `interval(1000)` resource cleanup in `ngOnDestroy()`, and live console observation.

## Objectives & Five Mandatory Wipro Exercises

| # | Wipro Exercise | Implementation | Status |
|---|---|---|---|
| 1 | Understand and demonstrate all eight Angular lifecycle methods | `LifecycleDemo` implements all 8 interfaces (`OnChanges`, `OnInit`, `DoCheck`, `AfterContentInit`, `AfterContentChecked`, `AfterViewInit`, `AfterViewChecked`, `OnDestroy`) | Complete |
| 2 | Implement `ngOnInit()` to load student records | `LifecycleStudentList` copies the 5 fictional records inside `ngOnInit()` with parent Create / Destroy / Recreate controls (`@if`) | Complete |
| 3 | Implement `ngOnChanges()` to track input property changes | Parent updates `student` via new object references (`{ ...student, marks }`), `title`, and `showAcademicDetails`; history records `previousValue`, `currentValue`, `firstChange`, and timestamp | Complete |
| 4 | Implement `ngOnDestroy()` for cleanup | Genuine RxJS `interval(1000)` subscription started in `ngOnInit()` and unsubscribed in `ngOnDestroy()`, verified with zero emissions after destroy | Complete |
| 5 | Observe lifecycle execution using `console.log()` | Every hook emits structured `[LifecycleDemo #id] <hook>` / `[LifecycleStudentList #id] <hook>` logs plus a bounded 100-entry UI event monitor | Complete |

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

## Constructor vs. Angular Lifecycle Hooks

- A TypeScript `constructor()` runs when JavaScript instantiates the component class. It is **not** an Angular lifecycle hook, and `@Input()` properties are **not yet bound** inside it.
- Angular lifecycle hooks are framework-invoked methods executed at specific phases after input binding, content projection, view creation, change detection checks, and before destruction.
- Initialization hooks (`ngOnInit`, `ngAfterContentInit`, `ngAfterViewInit`) run **once per component instance**. Checking hooks (`ngDoCheck`, `ngAfterContentChecked`, `ngAfterViewChecked`) execute repeatedly during change detection and must remain lightweight without mutating template-bound state.

## All Eight Lifecycle Hooks Comparison Table

| Lifecycle Hook | Purpose | Frequency |
|---|---|---|
| `ngOnChanges` | Track input changes | When bound inputs change |
| `ngOnInit` | Initialize component | Once per instance |
| `ngDoCheck` | Custom checking | During component checks |
| `ngAfterContentInit` | Initialize projected content | Once per instance |
| `ngAfterContentChecked` | Check projected content | During content checks |
| `ngAfterViewInit` | Initialize component view | Once per instance |
| `ngAfterViewChecked` | Check component view | During view checks |
| `ngOnDestroy` | Release resources | Once before destruction |

## Lifecycle Execution Order (Observed)

```mermaid
flowchart TD
  C["constructor() (JS class)"] --> OC["ngOnChanges()"]
  OC --> OI["ngOnInit()"]
  OI --> DC["ngDoCheck()"]
  DC --> ACI["ngAfterContentInit()"]
  ACI --> ACC["ngAfterContentChecked()"]
  ACC --> AVI["ngAfterViewInit()"]
  AVI --> AVC["ngAfterViewChecked()"]
  AVC -. "Subsequent input / CD checks" .-> DC
  AVC -. "Before DOM removal" .-> OD["ngOnDestroy()"]
```

Actual sequence captured live in the browser for `LifecycleDemo #1`:

```text
constructor (JS) → ngOnChanges() → ngOnInit() → ngDoCheck() → ngAfterContentInit() → ngAfterContentChecked() → ngAfterViewInit() → ngAfterViewChecked()
```

## Key Implementation Snippets

### 1. Loading Student Records in `ngOnInit()` (`lifecycle-student-list.ts`)

```ts
ngOnInit(): void {
  this.students = SAMPLE_STUDENTS.map((student) => ({ ...student }));
  this.loaded = true;
  this.initializedAt = formatLifecycleTime();
  const details = `Student records loaded: ${this.students.length} (active: ${this.activeStudents}, avg: ${this.averageMarks})`;
  console.log(`[LifecycleStudentList #${this.instanceId}] ngOnInit — ${details}`);
  this.recorder?.record('LifecycleStudentList', this.instanceId, 'ngOnInit', details);
}
```

### 2. Tracking Input References in `ngOnChanges()` (`lifecycle-demo.ts`)

```ts
ngOnChanges(changes: SimpleChanges): void {
  for (const propertyName of Object.keys(changes)) {
    const change = changes[propertyName];
    console.log(`[LifecycleDemo #${this.instanceId}] ngOnChanges`, {
      property: propertyName,
      previousValue: change.previousValue,
      currentValue: change.currentValue,
      firstChange: change.firstChange,
    });
    if (propertyName !== 'recorder') {
      this.recorder?.recordInputChange(
        this.instanceId,
        propertyName,
        change.previousValue,
        change.currentValue,
        change.firstChange,
      );
    }
  }
}
```

Immutable update in `LifecycleDashboard`:

```ts
this.selectedStudent = {
  ...this.selectedStudent,
  marks: Math.round(numeric * 100) / 100,
};
```

> Mutating `this.selectedStudent.marks = 95` in place keeps the same object reference, so Angular's default `ngOnChanges` reference check does **not** fire. Creating a shallow copy produces a new reference and triggers `ngOnChanges` with `firstChange: false`.

### 3. Content Projection (`@ContentChild`) & View Access (`@ViewChild`)

```ts
@ContentChild('projectedNote', { read: ElementRef })
projectedNoteRef?: ElementRef<HTMLElement>;

@ViewChild('studentView')
studentViewRef?: ElementRef<HTMLDivElement>;
```

Projected markup is passed by `LifecycleDashboard` into `<ng-content></ng-content>` and inspected in `ngAfterContentInit()`. The component's own `#studentView` card dimensions are measured in `ngAfterViewInit()` via `getBoundingClientRect()`.

### 4. RxJS Cleanup in `ngOnDestroy()`

```ts
ngOnInit(): void {
  this.timerSubscription = interval(1000).subscribe(() => {
    const nextSeconds = this.elapsedSeconds() + 1;
    this.elapsedSeconds.set(nextSeconds);
    this.recorder?.markTimerTick(this.instanceId, nextSeconds);
  });
}

ngOnDestroy(): void {
  this.timerSubscription?.unsubscribe();
  this.timerSubscription = undefined;
  this.timerRunning.set(false);
  this.resourceStatus.set('Cleaned up');
  this.recorder?.markTimerDestroyed(this.instanceId, this.elapsedSeconds());
}
```

Unsubscribing stops background emissions immediately, prevents memory leaks, and ensures destroyed component instances cannot mutate state or consume resources after removal.

### 5. Angular 21 Zoneless Change Detection Notes

- `elapsedSeconds`, `timerRunning`, `resourceStatus`, and dashboard `snapshot` use Angular `signal()` so asynchronous updates (such as `interval(1000)` and post-action snapshot refresh) update the DOM cleanly without `Zone.js`.
- `LifecycleRecorder` is a **plain non-reactive bounded class** (max 100 entries) — intentionally **not** an `@Injectable` service — so calling `recorder.record()` inside `ngDoCheck`, `ngAfterContentChecked`, and `ngAfterViewChecked` never triggers `NG0100` (`ExpressionChangedAfterItHasBeenCheckedError`) or infinite change detection loops.
- `LifecycleRecorder.getSnapshot()` shallow-clones `timerRecords` (and arrays) so snapshots remain truly immutable across change detection passes.

## Project Structure

```text
Day-29-Angular-Lifecycle-Methods/
├── public/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/
│   │   │   ├── footer/
│   │   │   ├── home/
│   │   │   ├── student/                  (Day 26 preserved)
│   │   │   ├── student-list/             (Day 27 preserved)
│   │   │   ├── directives-demo/          (Day 27 preserved)
│   │   │   ├── pipes-demo/               (Day 27 preserved)
│   │   │   ├── parent/                   (Day 28 preserved)
│   │   │   ├── child/                    (Day 28 preserved)
│   │   │   ├── student-card/             (Day 28 preserved)
│   │   │   ├── lifecycle-dashboard/      (Day 29 parent controller)
│   │   │   ├── lifecycle-demo/           (Day 29 all 8 hooks + RxJS timer)
│   │   │   └── lifecycle-student-list/   (Day 29 ngOnInit loader)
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
├── screenshots/                          (28 verified PNG screenshots)
├── results/                              (UTF-8 build, test, console & browser JSON reports)
├── angular.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Setup, Build & Execution Commands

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

- **Production build (`ng build --configuration=production`):** Exit code `0`, bundle `344.29 kB` initial (`84.88 kB` estimated transfer) in `7.844 s`. Only warning is the inherited Day-26 `student.css` size (`6.28 kB` vs `4.00 kB` budget, below error limit; budget intentionally unchanged). Full log: [`results/build-output.txt`](results/build-output.txt).
- **Automated tests (`ng test --watch=false`):** Exit code `0`, **`14/14` test files passed (`38/38` tests)** in `12.13 s`. Covers all 8 hooks, exact initial order, `SimpleChanges`, immutable updates, content projection, `ViewChild`, deterministic fake timers (`vi.useFakeTimers()` + `vi.useRealTimers()`), `ngOnDestroy` cleanup (0 emissions post-destroy), recreation, bounded 100-entry rotation, clear logs, and Day 26–28 regressions. Full log: [`results/test-results.txt`](results/test-results.txt).
- **Live browser verification (`http://localhost:4200/`):** **`27/27` checks passed**, **`0` console errors**, **`0` page exceptions**, `155` console lines captured (no infinite CD loops). Verified real RxJS timer stopped on destroy (`12 -> 12` ticks before/after a `3.2 s` wait), `0` post-destroy emissions across instances `#1`–`#3`, and zero horizontal overflow at `1440px`, `1024px`, `768px`, and `390px`. Reports: [`results/browser-verification.json`](results/browser-verification.json) and [`results/browser-console.txt`](results/browser-console.txt).

## Screenshot Index (28 Genuine Screenshots)

> Screenshots `01`–`24` and `26` are direct live headless Chrome captures of `http://localhost:4200/` using CDP page-absolute clipping. Screenshots `25`, `27`, and `28` are clearly labelled HTML viewer renders of the genuine captured UTF-8 execution logs stored under `results/`.

| # | Filename | Description | Capture Type |
|---|---|---|---|
| 01 | `screenshots/01-angular-application-running.png` | EduManage Angular Day 29 running at `http://localhost:4200/` | Live browser |
| 02 | `screenshots/02-complete-lifecycle-dashboard.png` | Complete Lifecycle Dashboard section | Live browser |
| 03 | `screenshots/03-lifecycle-component-mounted.png` | Mounted `LifecycleDemo` instance `#1` with live timer & slots | Live browser |
| 04 | `screenshots/04-initial-lifecycle-sequence.png` | Observed initial execution sequence timeline | Live browser |
| 05 | `screenshots/05-ngonchanges-initial.png` | Initial `ngOnChanges()` entries with `firstChange: true` | Live browser |
| 06 | `screenshots/06-ngoninit-student-records.png` | Five fictional student records loaded via `ngOnInit()` (avg `86.40`) | Live browser |
| 07 | `screenshots/07-ngdocheck-execution.png` | Filtered monitor showing real `ngDoCheck` executions | Live browser |
| 08 | `screenshots/08-ngaftercontentinit.png` | Filtered monitor showing real `ngAfterContentInit` execution | Live browser |
| 09 | `screenshots/09-ngaftercontentchecked.png` | Filtered monitor showing real `ngAfterContentChecked` executions | Live browser |
| 10 | `screenshots/10-ngafterviewinit.png` | Filtered monitor showing real `ngAfterViewInit` execution | Live browser |
| 11 | `screenshots/11-ngafterviewchecked.png` | Filtered monitor showing real `ngAfterViewChecked` executions | Live browser |
| 12 | `screenshots/12-student-input-changed.png` | Switching selected student to Priya Sharma (`#102`) | Live browser |
| 13 | `screenshots/13-previous-current-input-values.png` | `SimpleChanges` previous vs current values (`firstChange: false`) | Live browser |
| 14 | `screenshots/14-title-input-changed.png` | Live `[title]` input updated to `Day 29 Live Verified Title` | Live browser |
| 15 | `screenshots/15-marks-input-changed.png` | Immutable `student.marks` update (`88 -> 95`) | Live browser |
| 16 | `screenshots/16-content-projection.png` | `@ContentChild` projected content inspection card | Live browser |
| 17 | `screenshots/17-viewchild-demonstration.png` | `@ViewChild` DOM element & bounding-box inspection card | Live browser |
| 18 | `screenshots/18-timer-running.png` | Live RxJS `interval(1000)` timer banner running | Live browser |
| 19 | `screenshots/19-component-destroyed.png` | `LifecycleDemo` removed from DOM via `@if` placeholder | Live browser |
| 20 | `screenshots/20-ngondestroy-cleanup.png` | Filtered monitor showing genuine `ngOnDestroy` cleanup event | Live browser |
| 21 | `screenshots/21-timer-cleanup-verification.png` | Cleanup table proving `12s` stopped and `0` post-destroy emissions | Live browser |
| 22 | `screenshots/22-component-recreated.png` | Fresh `LifecycleDemo` instance `#2` recreated | Live browser |
| 23 | `screenshots/23-lifecycle-event-history.png` | Bounded 100-entry event monitor showing history rotation | Live browser |
| 24 | `screenshots/24-filtered-lifecycle-logs.png` | Event monitor filtered to `ngOnChanges` | Live browser |
| 25 | `screenshots/25-browser-console-lifecycle-logs.png` | Captured browser console lifecycle logs | Rendered UTF-8 log |
| 26 | `screenshots/26-responsive-mobile.png` | Responsive mobile viewport (`390×844`, zero overflow) | Live browser |
| 27 | `screenshots/27-production-build.png` | Production build output (`344.29 kB`, exit `0`) | Rendered UTF-8 log |
| 28 | `screenshots/28-automated-test-results.png` | Automated Vitest results summary (`14/14` files, `38/38` passed) | Rendered UTF-8 log |

## Concepts Learned

- Difference between a JS class `constructor()` and Angular lifecycle hooks.
- Execution order and frequency of all eight hooks across initialization, content projection, view rendering, change detection, and destruction.
- Why immutable object references trigger `ngOnChanges()` while in-place mutation does not.
- Using `<ng-content>` with `@ContentChild` and template refs with `@ViewChild`.
- Preventing memory leaks by unsubscribing RxJS observables in `ngOnDestroy()`.
- Safely observing checking hooks (`ngDoCheck`, `ngAfterContentChecked`, `ngAfterViewChecked`) without triggering `NG0100` or change detection loops in zoneless Angular 21.

## Known Limitations

- All student records are fictional and stored locally in memory (no backend APIs or injectable services yet, per Day-29 scope).
- The UI event monitor displays snapshots refreshed on user lifecycle actions or via *Refresh Snapshot* rather than live-mutating on every checking hook (intentional design to prevent feedback loops).
- Inherited Day-26 `student.css` triggers a non-blocking budget warning (`6.28 kB` vs `4.00 kB`).
- Screenshots `25`, `27`, and `28` are rendered HTML views of captured UTF-8 logs rather than native OS terminal/DevTools screenshots.
