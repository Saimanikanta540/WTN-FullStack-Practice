# Day 34 — Viva Questions & Answers (`EduManage`)

32 concise, practical viva Q&As grounded directly in `Day-34-Angular-Mini-Project`.

1. **What is Angular's standalone component architecture?**  
   Each component declares its own `imports: [...]` directly in `@Component`, removing the need for `NgModule` boilerplate. EduManage uses standalone components everywhere (`App`, `Dashboard`, `StudentManagement`, etc.).

2. **How is EduManage bootstrapped?**  
   `src/main.ts` calls `bootstrapApplication(App, appConfig)` where `appConfig` registers `provideRouter(routes)`, `provideHttpClient()`, `provideBrowserGlobalErrorListeners()`, and `provideEduManageIcons()`.

3. **Why did we use TypeScript over plain JavaScript?**  
   Interfaces like `StudentDto`, `DepartmentDto`, and `CreateStudentRequest` catch contract mismatches at compile time before hitting the Spring Boot API.

4. **What are the four types of data binding in Angular?**  
   Interpolation (`{{ student.studentName }}`), property binding (`[disabled]="!student.active"`), event binding (`(click)="toggleStatus()"`), and two-way binding (`[(ngModel)]="student.studentName"`).

5. **How does modern control flow (`@if`, `@for`, `@switch`) differ from `*ngIf`/`*ngFor`?**  
   It is built into the template compiler (no `CommonModule` import required for basic control flow), provides cleaner `@empty` blocks, and enforces mandatory `track` keys (e.g., `track s.studentId`).

6. **What built-in pipes are demonstrated in EduManage?**  
   `UpperCasePipe`, `LowerCasePipe`, `DatePipe`, `CurrencyPipe`, and `DecimalPipe` inside the lazy-loaded `/learning` archive (`PipesDemo`).

7. **How does parent–child communication work?**  
   Parent passes data down via `@Input()` property binding and child notifies parent upward via `@Output()` with `EventEmitter` (demonstrated in `ParentComponent`, `ChildComponent`, and `StudentCard`).

8. **Name all eight Angular lifecycle hooks and when `ngOnInit` vs `ngOnDestroy` run.**  
   `ngOnChanges`, `ngOnInit`, `ngDoCheck`, `ngAfterContentInit`, `ngAfterContentChecked`, `ngAfterViewInit`, `ngAfterViewChecked`, `ngOnDestroy`. `ngOnInit` loads initial data (`getStudents()`); `ngOnDestroy` cleans up timers/subscriptions.

9. **What is the difference between `constructor()` DI and `inject()`?**  
   `StudentComponent` uses classic constructor injection (`constructor(readonly studentService: DemoStudentService)`), while newer components like `Dashboard` and `StudentManagement` use functional `inject(StudentService)`.

10. **What does `providedIn: 'root'` do?**  
    Registers a single shared singleton instance across the entire application and allows tree-shaking if unused.

11. **How do Angular Signals differ from RxJS Observables?**  
    Signals hold synchronous reactive state (`students = signal<StudentDto[]>([])`, `computed()`), ideal for template rendering. Observables represent asynchronous streams (`HttpClient.get()` returns an `Observable`).

12. **How is lazy loading configured in `app.routes.ts`?**  
    Routes use `loadComponent: () => import('./components/dashboard/dashboard').then((m) => m.Dashboard)`, splitting each feature into its own JS chunk loaded on demand.

13. **How does dynamic routing retrieve the student ID?**  
    `StudentDetails` reads the `:id` parameter from `ActivatedRoute` (`paramMap`), validates it is a positive integer, and calls `GET /api/students/{id}` only for valid IDs.

14. **Why do we use `RouterLink` and `RouterLinkActive` instead of `href`?**  
    They perform client-side SPA navigation without full-page reloads and automatically toggle the active CSS class (`d33-nav-active`).

15. **What is the wildcard route `**` used for?**  
    It catches unknown URLs and renders `NotFound` gracefully instead of failing.

16. **How do Template-Driven Forms differ from Reactive Forms?**  
    Template-Driven Forms (`FormsModule`, `ngModel`) configure validation in HTML templates and are great for simple forms. Reactive Forms (`ReactiveFormsModule`, `FormBuilder`) define typed `FormGroup`s and validators programmatically in TypeScript for complex/scalable logic and unit testing.

17. **What validators are enforced on EduManage registration forms?**  
    `required`, `nonWhitespaceValidator`, `minlength(3)`, Unicode name `pattern`, `email`, `min(0)`, `max(100)`, and `allowedDepartmentValidator` (cross-checking loaded MySQL departments).

18. **Why is `0` accepted as valid marks?**  
    `0` is a valid academic score (`@DecimalMin("0.0")` on backend). Forms check explicit `null`/`''` emptiness rather than falsy `!marks` checks so `0` passes validation.

19. **What is the difference between frontend validation and backend validation?**  
    Frontend validation provides instant UX feedback and blocks invalid requests in the browser. Backend Jakarta Bean Validation (`@Valid`) protects the database even when clients call the API directly (e.g., via Postman or `curl`).

20. **Why must Angular communicate with MySQL through Spring Boot?**  
    Browsers cannot open raw TCP connections to MySQL securely, and exposing DB credentials to frontend code would be a severe security vulnerability. Spring Boot enforces API contracts, validation, and safe JPA persistence.

21. **What are the 9 mandatory Angular Material components used in EduManage?**  
    `MatToolbar`, `MatSidenav`, `MatTable`, `MatPaginator`, `MatSort`, `MatFormField`, `MatInput`, `MatButton`, and `MatDialog` (plus `MatCard`, `MatSelect`, `MatSnackBar`, `MatProgressSpinner`, `MatIcon`).

22. **Is pagination/sorting in `MatTable` client-side or server-side?**  
    Client-side via `MatTableDataSource`, because `Day-04-Exception-Handling`'s `GET /students` returns a full JSON array without server pagination parameters.

23. **How does `MatSort` sort numeric marks and nested department names?**  
    Via a custom `sortingDataAccessor` that returns numeric `item.marks` for `'marks'` and `getDepartmentLabel(item).toLowerCase()` for `'department'`.

24. **How does `MatDialog` prevent accidental deletion?**  
    `openDeleteDialog()` opens `DeleteStudentDialog` and only calls `DELETE /api/students/{id}` if `afterClosed()` emits strictly `true`. Cancel emits `false`; Escape/backdrop emits `undefined`.

25. **Why did we add `clampPaginatorPage()` after deletion?**  
    If a user deletes the last remaining row on page 2, `pageIndex` would otherwise stay at `1` showing an empty table. Clamping moves them cleanly back to the last valid page.

26. **How are HTTP errors handled in `StudentService`?**  
    RxJS `catchError` passes errors to `mapHttpError()`, translating status `0`, `400` (`fieldErrors`), `404`, `409` (duplicate email), and `500` into safe `FriendlyApiError` objects without leaking stack traces.

27. **Why are `POST`, `PUT`, and `DELETE` never automatically retried?**  
    They are non-idempotent/mutating operations; automatic retries could create duplicate records or cause unexpected side effects.

28. **How does the Angular dev proxy (`proxy.conf.json`) work?**  
    During `ng serve`, requests to `/api/*` on `localhost:4200` are forwarded same-origin to `http://localhost:8000/*`, avoiding CORS issues without modifying the backend.

29. **How were the local Material icons tested without network requests or console errors?**  
    `src/app/utils/material-icons.ts` registers static SVG literals into `MatIconRegistry` tracked by a `WeakSet<MatIconRegistry>` via `provideEduManageIcons()` (`provideAppInitializer()`). Isolated specs include `provideEduManageIcons()` so `Error retrieving icon` never occurs.

30. **What was the single biggest bundle-size win in Day-34?**  
    Replacing the `MatListModule` barrel import in `app.ts` with selective imports and a semantic `<nav>` list stopped `MatSelectionList` from pulling `48.90 kB` of `@angular/forms` into the initial bundle. Together with lazy-loading `/dashboard`, the initial bundle dropped **`603.89 kB` → `493.03 kB` (`-18.36%`)**.

31. **How did you fix the `student.css` warning without raising the budget?**  
    Deleted unused selectors and reused existing shared `d27-*` classes in `student.html`, bringing `student.css` from `6.28 kB` down below the `4.00 kB` budget with zero warnings.

32. **Why is `vitest-lowmem.config.mjs` configured with `maxWorkers: 2`?**  
    On a constrained Windows workstation (~2.4 GB free RAM), Vitest's default parallel worker pool can hit V8 OOM errors. Capping `maxWorkers: 2` runs all 30 test files / 60 tests cleanly in ~5 seconds.
