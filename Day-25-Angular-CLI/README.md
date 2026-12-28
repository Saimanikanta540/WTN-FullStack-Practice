# Day 25 — Angular Overview and CLI

Introduction to Angular (`student-angular-app`), Angular CLI `21.2.34`, project structure, standalone components, and component composition inside `Day-25-Angular-CLI`.

## Four Mandatory Wipro Exercises

| # | Exercise | Status | Key Implementation |
|---|---|---|---|
| 1 | Install Node.js & Angular CLI | Completed | Global `@angular/cli` `21.2.34`, Node.js `v24.14.0`, npm `11.5.2` |
| 2 | Create and run Angular application | Completed | `student-angular-app` via `ng new` (standalone, strict TS, CSS, no SSR/Router/git) |
| 3 | Understand Angular project structure | Completed | Documented below (`src/`, `src/app/`, `public/`, `angular.json`, `main.ts`, `tsconfig.json`) |
| 4 | Create Header, Footer, Home & Student components | Completed | [header](./src/app/components/header/), [home](./src/app/components/home/), [student](./src/app/components/student/), [footer](./src/app/components/footer/) |

## D: Drive Environment Configuration

Because `C:` had low free disk space (**3.68 GB** free vs **225.42 GB** free on `D:`), development caches and temp directories were configured on `D:`:
- `D:\.dev-cache\npm-cache` → `npm config set cache D:\.dev-cache\npm-cache`
- `D:\.dev-cache\npm-global` → `npm config set prefix D:\.dev-cache\npm-global` (prepended to session `PATH`)
- `D:\.dev-cache\temp` → `TEMP` and `TMP` for the current session

No files were deleted from `C:`.

## Verified Versions

- **Node.js:** `v24.14.0` · **npm:** `11.5.2`
- **Angular CLI:** `21.2.34` · **`@angular/build`:** `21.2.34`
- **Angular Framework (`@angular/core`, `common`, `compiler`, `forms`, `platform-browser`, `router`):** `21.2.28`
- **TypeScript:** `5.9.3` · **RxJS:** `7.8.2` · **Vitest:** `4.1.12`

## Common Angular CLI Commands

| Command | Purpose |
|---|---|
| `ng new <name>` | Scaffolds a new standalone Angular workspace |
| `ng generate component <path>` | Generates TS, HTML, CSS, and Vitest spec files |
| `ng serve -o` | Starts the dev server (`http://localhost:4200`) and opens browser |
| `ng build --configuration=production` | Builds optimized production bundles to `dist/` |
| `ng test --watch=false` | Runs unit tests once using Vitest |
| `ng version` | Displays CLI, Angular, Node, and TypeScript versions |

## Angular Project Structure (2025 Standalone Style Guide)

```text
Day-25-Angular-CLI/
├── public/
│   ├── favicon.ico
│   └── edumanage-mark.svg      # Static public asset copied directly to output root
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── header/         # header.ts, header.html, header.css, header.spec.ts
│   │   │   ├── footer/         # footer.ts, footer.html, footer.css, footer.spec.ts
│   │   │   ├── home/           # home.ts, home.html, home.css, home.spec.ts
│   │   │   └── student/        # student.ts, student.html, student.css, student.spec.ts
│   │   ├── models/
│   │   │   └── student.model.ts
│   │   ├── app.ts              # Root component (Header -> Home -> Student -> Footer)
│   │   ├── app.html
│   │   ├── app.css
│   │   ├── app.config.ts       # Application configuration passed to bootstrapApplication()
│   │   └── app.spec.ts
│   ├── main.ts                 # Calls bootstrapApplication(App, appConfig)
│   ├── index.html              # Hosts <app-root></app-root>
│   └── styles.css              # Global palette & layout CSS
├── results/                    # Saved build, test & browser verification reports
├── screenshots/                # 12 genuine PNG captures
├── angular.json                # CLI build, serve, assets & test config
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### `public/` vs Traditional `src/assets/`
- Modern Angular CLI (v18+/v21) serves static files from **`public/`** by default (`angular.json` copies `public/**/*` straight to the output root, so `public/edumanage-mark.svg` is referenced as `src="edumanage-mark.svg"`).
- Earlier Angular versions used `src/assets/` and referenced files via `assets/...`. No unused `src/assets/` folder was created.

### Bootstrapping & Standalone Components
- `src/main.ts` calls `bootstrapApplication(App, appConfig)` — no `NgModule` (`app.module.ts`) is required.
- Each component uses `@Component({ selector, imports, templateUrl, styleUrl })`.
- Root `App` imports `[Header, Home, StudentComponent, Footer]` directly and renders them in order: `Header → Home → Student → Footer`.

```ts
// src/app/app.ts
@Component({
  selector: 'app-root',
  imports: [Header, Home, StudentComponent, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = 'EduManage Angular';
}
```

## Installation & Execution

```powershell
cd Day-25-Angular-CLI
npm ci
npx ng build --configuration=production
npx ng test --watch=false
npx ng serve --port=4200
```

## Verification Results

- **Production build (`ng build --configuration=production`):** Exit `0` — initial total `107.84 kB` raw (`32.03 kB` estimated transfer) saved in [build-output.txt](./results/build-output.txt).
- **Automated tests (`ng test --watch=false` via Vitest `4.1.12`):** **5/5 test files, 6/6 tests passed** (`6.22s`) saved in [test-results.txt](./results/test-results.txt).
- **Live browser (`http://localhost:4200`):** All 4 components rendered in order, `edumanage-mark.svg` loaded cleanly, **`0` console errors**, **`0` exceptions**.
- **Responsive layout:** `overflow=false` at **`1440px`**, **`1024px`**, **`768px`**, and **`390px`** ([browser-verification.json](./results/browser-verification.json)).

## Screenshot Index (12 PNGs)

> Note: Browser screenshots (`04`–`10`) are direct live Chrome captures of `http://localhost:4200`. CLI screenshots (`01`–`03`, `11`–`12`) are genuine verbatim CLI/file captures rendered in headless Chrome.

| # | File | Description |
|---|---|---|
| 1 | [01-node-and-npm-versions.png](./screenshots/01-node-and-npm-versions.png) | Node.js, npm & D: drive cache environment |
| 2 | [02-angular-cli-version.png](./screenshots/02-angular-cli-version.png) | `npx ng version` output |
| 3 | [03-angular-project-structure.png](./screenshots/03-angular-project-structure.png) | Generated Angular 21 project tree |
| 4 | [04-angular-application-running.png](./screenshots/04-angular-application-running.png) | Running Angular app at `http://localhost:4200` |
| 5 | [05-header-component.png](./screenshots/05-header-component.png) | `Header` component with SVG mark & Day 25 badge |
| 6 | [06-home-component.png](./screenshots/06-home-component.png) | `Home` welcome section & 4 component cards |
| 7 | [07-student-component.png](./screenshots/07-student-component.png) | `Student` card (ID 101, Arjun Kumar, CSE, 92) |
| 8 | [08-footer-component.png](./screenshots/08-footer-component.png) | `Footer` component |
| 9 | [09-complete-angular-dashboard.png](./screenshots/09-complete-angular-dashboard.png) | Full-page composed dashboard |
| 10 | [10-responsive-mobile.png](./screenshots/10-responsive-mobile.png) | Mobile layout (`390px`, zero overflow) |
| 11 | [11-production-build.png](./screenshots/11-production-build.png) | Production build output |
| 12 | [12-automated-test-results.png](./screenshots/12-automated-test-results.png) | Vitest test results (`5/5` files, `6/6` tests) |

## Concepts Learned & Scope

- Installing Angular CLI and configuring D: drive caches on low-space hosts.
- Modern standalone Angular 21 bootstrapping (`bootstrapApplication`), 2025 style guide filenames, and `public/` asset serving.
- Composing reusable standalone components (`Header`, `Home`, `Student`, `Footer`) with typed TypeScript interfaces (`Student`).
- Unit testing standalone Angular components with **Vitest**.
- **Not included in Day-25 (by design):** Advanced data binding / `ngModel`, Angular Router, services, backend integration, or authentication. Day-26 was intentionally **not** started.
