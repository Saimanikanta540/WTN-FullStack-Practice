# Day 21 — Routing Transitions and Node.js

## Objective

Extend the Day-20 Student Management Portal with **nested React routing**, **dynamic student ID routes**, **breadcrumb and programmatic navigation**, and a **native Node.js HTTP backend** covering Node.js core fundamentals (modules, npm, Buffers, Streams, and File System) plus a read-only Student JSON API.

## Six Mandatory Wipro Exercises

| # | Exercise | Implementation | Status |
|---|---|---|---|
| 1 | Nested routing with shared layout & `<Outlet />` | [StudentLayout.jsx](./frontend/src/layouts/StudentLayout.jsx), [App.jsx](./frontend/src/App.jsx) | Completed |
| 2 | Dynamic student ID routing with `useParams()` | [StudentProfilePage.jsx](./frontend/src/pages/students/StudentProfilePage.jsx) | Completed |
| 3 | Navigation, breadcrumbs, safe redirects & transitions | [StudentLayout.jsx](./frontend/src/layouts/StudentLayout.jsx), [safeRedirect.js](./frontend/src/utils/safeRedirect.js), [Navbar.jsx](./frontend/src/components/layout/Navbar.jsx), [App.css](./frontend/src/App.css) | Completed |
| 4 | Basic native Node.js HTTP server (`node:http`) | [server.js](./backend/src/server.js) | Completed |
| 5 | Node.js fundamentals (Modules, npm, Buffers, Streams, FS) | [backend/examples/](./backend/examples/) | Completed |
| 6 | Read-only Student JSON API | [studentService.js](./backend/src/services/studentService.js), [students.json](./backend/src/data/students.json) | Completed |

Additional deliverables included:
- **Node.js Learning Lab page** ([NodeLabPage.jsx](./frontend/src/pages/NodeLabPage.jsx)) with an optional live read-only `fetch` API explorer (loading state, HTTP status badge, error handling, Retry button, Vite dev proxy + `VITE_NODE_API_URL` support).
- **Automated backend test suite** ([student-api.test.js](./backend/tests/student-api.test.js)) using Node's built-in `node:test`.
- **Postman Collection v2.1** ([Day-21-NodeJS.postman_collection.json](./postman/Day-21-NodeJS.postman_collection.json)) executed via Newman with saved reports in [postman/results/](./postman/results/).

## Technologies & Verified Versions

| Layer | Technology | Version |
|---|---|---|
| Runtime | Node.js | `v24.14.0` |
| Package Manager | npm | `11.5.2` |
| Frontend Library | React / React DOM | `19.3.1` |
| Routing | React Router DOM | `7.18.8` |
| Build Tool | Vite | `8.4.6` |
| Linter | ESLint | `9.39.5` |
| Styling | Plain CSS3 (Flexbox & Grid) | — |
| Backend HTTP | Native `node:http` (ES modules, zero third-party deps) | Built-in |
| Backend Testing | Native `node:test` | Built-in |

## Project Structure

```text
Day-21-React-Routing-NodeJS/
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable Day-15..Day-20 UI, forms, HOC, render-props
│   │   ├── context/             # AuthContext, StudentContext, CourseContext + Providers
│   │   ├── data/                # Fictional local students & courses arrays
│   │   ├── hoc/                 # withLogger HOC
│   │   ├── hooks/               # useAuth, useStudents, useCourses
│   │   ├── layouts/
│   │   │   └── StudentLayout.jsx
│   │   ├── pages/
│   │   │   ├── students/
│   │   │   │   ├── StudentDirectoryPage.jsx
│   │   │   │   ├── StudentProfilePage.jsx
│   │   │   │   ├── StudentRegistrationPage.jsx
│   │   │   │   └── StudentSummaryPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   ├── CoursesPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LearningLabPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NodeLabPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── routes/ProtectedRoute.jsx
│   │   ├── utils/
│   │   │   ├── componentLogger.js
│   │   │   ├── safeRedirect.js
│   │   │   └── studentValidation.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── backend/
│   ├── examples/
│   │   ├── buffer-demo.js
│   │   ├── filesystem-demo.js
│   │   ├── modules-demo.js
│   │   └── streams-demo.js
│   ├── src/
│   │   ├── data/students.json
│   │   ├── services/studentService.js
│   │   ├── utils/studentUtils.js
│   │   └── server.js
│   ├── tests/
│   │   └── student-api.test.js
│   └── package.json
├── postman/
│   ├── results/
│   │   ├── newman-report.json
│   │   └── newman-summary.txt
│   └── Day-21-NodeJS.postman_collection.json
├── screenshots/
│   ├── frontend/                # 18 PNGs
│   ├── backend/                 # 8 PNGs
│   └── postman/                 # 1 PNG
├── .gitignore
└── README.md
```

## Installation & Running Locally

### 1. Start the Native Node.js Backend (Port 3000)

The backend uses only built-in Node.js modules, so no `npm install` is needed.

```powershell
cd Day-21-React-Routing-NodeJS\backend
npm start            # Runs node src/server.js at http://localhost:3000 (127.0.0.1:3000)
# or:
npm run dev          # Watch mode (node --watch src/server.js)
```

Run the automated test suite and fundamentals demos:

```powershell
npm test             # Runs node --test (22 unit/integration/core tests)
npm run demo:modules # ES modules & reusable utilities
npm run demo:buffer  # Buffer.from, Buffer.alloc, UTF-8 byte lengths, Buffer.concat
npm run demo:streams # createReadStream chunks + pipeline copy to .runtime/
npm run demo:fs      # Async node:fs/promises CRUD lifecycle inside .runtime/
npm run demos        # Runs all four examples in sequence
```

### 2. Start the React Frontend (Port 5173)

```powershell
cd Day-21-React-Routing-NodeJS\frontend
npm ci
npm run lint
npm run build
npm run dev          # Starts Vite at http://localhost:5173/
```

Vite proxies `/health` and `/api` to `http://127.0.0.1:3000`. You can override the Node API base URL via `VITE_NODE_API_URL`. The backend also enables restricted development CORS for `localhost` / `127.0.0.1` on ports `5173` and `5174`.

### Demo Authentication Credentials

Protected routes (`/students/*`) use the Day-20 simulated frontend `AuthContext`:
- **Email:** `student@example.com`
- **Password:** `Student@123`

> Passwords are never stored in `sessionStorage` or logged. This authentication is strictly a frontend learning demonstration.

## Architecture Diagrams

### Full-Stack Request & Routing Overview

```mermaid
flowchart LR
  User["Browser User"] --> Vite["React + Vite Frontend\nhttp://localhost:5173"]
  Vite --> Public["Public Routes\n/, /courses, /about,\n/login, /learning-lab, /node-lab"]
  Vite --> Guard["ProtectedRoute\n(AuthContext)"]
  Guard --> Layout["StudentLayout\n(Outlet + Breadcrumbs + Summary)"]
  Layout --> Dir["/students\nStudentDirectoryPage"]
  Layout --> Reg["/students/register\nStudentRegistrationPage"]
  Layout --> Sum["/students/summary\nStudentSummaryPage"]
  Layout --> Prof["/students/:studentId\nStudentProfilePage"]
  Vite -. "Optional Live Read-Only fetch\n(/api, /health proxy)" .-> Node["Native Node.js HTTP Server\nhttp://127.0.0.1:3000"]
  Node --> Service["studentService.js"]
  Service --> Json["src/data/students.json\n(5 static fictional records)"]
```

### Nested Route Hierarchy

```mermaid
flowchart TD
  App["App (BrowserRouter)"] --> Home["/ → HomePage"]
  App --> Students["/students → ProtectedRoute → StudentLayout"]
  Students --> Index["index → StudentDirectoryPage"]
  Students --> Register["register → StudentRegistrationPage"]
  Students --> Summary["summary → StudentSummaryPage"]
  Students --> Dynamic[":studentId → StudentProfilePage"]
  App --> Courses["/courses → CoursesPage"]
  App --> About["/about → AboutPage"]
  App --> Login["/login → LoginPage"]
  App --> Lab["/learning-lab → LearningLabPage"]
  App --> NodeLab["/node-lab → NodeLabPage"]
  App --> Fallback["* → NotFoundPage"]
```

### API Request-Response Flow

```mermaid
sequenceDiagram
  participant Client as Client (Browser / Newman)
  participant Server as server.js (node:http)
  participant Service as studentService.js
  participant File as students.json

  Client->>Server: GET /api/students/summary
  Server->>Server: Match exact route BEFORE /api/students/:studentId
  Server->>Service: getStudentSummary()
  Service->>File: fs/promises readFile('utf8')
  File-->>Service: JSON array (5 records)
  Service-->>Server: { totalStudents: 5, averageMarks: 86.4, ... }
  Server-->>Client: 200 OK (application/json; charset=utf-8)
```

## Frontend Routing & Navigation Details

- **Nested routes & `<Outlet />`:** `StudentLayout` stays mounted across `/students`, `/students/register`, `/students/summary`, and `/students/:studentId`, rendering breadcrumbs, shared student counts from `StudentContext`, and a sub-navigation bar around `<Outlet />`.
- **Dynamic route parameters:** `StudentProfilePage` reads `useParams().studentId`, validates numeric format (`400 Invalid Student ID`), looks up the student in `StudentContext` (`404 Student Not Found` if missing), and renders `Not Assigned` for marks on newly registered students.
- **Safe post-login redirects:** `safeRedirect.js` allows internal destinations including nested student profile URLs (e.g., `/students/101`) while blocking external or protocol-relative redirects. When an unauthenticated visitor opens `/students/101`, they are redirected to `/login`, and successful sign-in returns them straight to `/students/101`.
- **Subtle page transitions:** `StudentLayout` applies a CSS transition on `location.pathname` changes inside `@media (prefers-reduced-motion: reduce)`-aware styles without any animation library.
- **Context API preservation:** `AuthContext`, `StudentContext`, and `CourseContext` remain active across all public and nested routes. Newly registered students live in React memory (not written to the read-only Node.js server) and use `rollNumber` as their dynamic profile ID.

### Key Frontend Snippets

**Nested route configuration ([App.jsx](./frontend/src/App.jsx#L28-L41)):**

```jsx
<Route
  path="/students"
  element={
    <ProtectedRoute>
      <StudentLayout />
    </ProtectedRoute>
  }
>
  <Route index element={<StudentDirectoryPage />} />
  <Route path="register" element={<StudentRegistrationPage />} />
  <Route path="summary" element={<StudentSummaryPage />} />
  <Route path=":studentId" element={<StudentProfilePage />} />
</Route>
```

**Breadcrumb derivation & `<Outlet />` ([StudentLayout.jsx](./frontend/src/layouts/StudentLayout.jsx#L20-L30)):**

```jsx
let currentCrumb = null
if (location.pathname === '/students/register') {
  currentCrumb = 'Register Student'
} else if (location.pathname === '/students/summary') {
  currentCrumb = 'Summary'
} else if (studentId) {
  currentCrumb = activeProfileStudent ? activeProfileStudent.studentName : `Student ${studentId}`
}
```

**Dynamic ID validation ([StudentProfilePage.jsx](./frontend/src/pages/students/StudentProfilePage.jsx#L12-L20)):**

```jsx
const VALID_ROUTE_ID_PATTERN = /^[0-9]+$/

function StudentProfilePage() {
  const { studentId } = useParams()
  const { findStudentByRouteId } = useStudents()
  const navigate = useNavigate()

  const isValidFormat = typeof studentId === 'string' && VALID_ROUTE_ID_PATTERN.test(studentId)
  const student = isValidFormat ? findStudentByRouteId(studentId) : null
```

## Node.js Backend & Fundamentals

### Core Concepts Covered

- **Native HTTP Server (`node:http`):** `createAppServer()` binds to `127.0.0.1:3000` (configurable via `PORT`), sets `Content-Type: application/json; charset=utf-8`, checks exact route `/api/students/summary` before `:studentId`, returns `Allow: GET` for unsupported methods (`405`), suppresses stack traces on `500`, and closes gracefully on `SIGINT`/`SIGTERM`.
- **ES Modules vs CommonJS:** Configured with `"type": "module"` using `import`/`export` syntax and `fileURLToPath(import.meta.url)` instead of CommonJS `require()` / `__dirname`. `modules-demo.js` imports reusable helpers from `src/utils/studentUtils.js`.
- **npm & `package.json`:** Demonstrates `type`, `engines`, `scripts` (`start`, `dev`, `test`, `demo:*`, `demos`), and distinguishes runtime `dependencies` from `devDependencies`. The backend intentionally installs zero third-party packages.
- **Buffers (`buffer-demo.js`):** Demonstrates `Buffer.from()`, safe zero-filled `Buffer.alloc()`, `Buffer.concat()`, UTF-8 encoding/decoding, and multi-byte Unicode strings (character length vs byte length). `Buffer.allocUnsafe` is intentionally never used.
- **Streams (`streams-demo.js`):** Reads `students.json` chunk-by-chunk (`highWaterMark: 128`) and copies it via `pipeline(createReadStream(...), createWriteStream(...))` into `.runtime/students-stream-copy.json`, verifying byte-for-byte equality without modifying the source file.
- **File System (`filesystem-demo.js`):** Uses asynchronous `node:fs/promises` APIs to create `.runtime/`, write/read JSON, append log data, inspect metadata with `stat()`, and delete temporary demonstration files.

### Day-21 Node.js vs Day-14 Spring Boot Backend

| Aspect | Day-21 Node.js Backend | Day-14 Spring Boot Microservices |
|---|---|---|
| Runtime / Framework | Native Node.js `node:http` (zero frameworks) | Java, Spring Boot, Eureka, API Gateway |
| Data Store | Static read-only `students.json` file | MySQL relational database + Kafka events |
| Operations | Read-only `GET` endpoints | Full CRUD microservices |
| Purpose | Learn HTTP, modules, Buffers, Streams, FS | Enterprise microservices architecture |

### Key Backend Snippets

**Strict JSON loading ([studentService.js](./backend/src/services/studentService.js#L15-L39)):**

```js
export async function loadStudents(filePath = DEFAULT_STUDENTS_FILE) {
  let rawContent
  try {
    rawContent = await readFile(filePath, 'utf8')
  } catch (error) {
    const wrapped = new Error(`Failed to read student data file: ${error.code || error.message}`)
    wrapped.code = error.code || 'DATA_READ_ERROR'
    throw wrapped
  }
  const parsed = JSON.parse(rawContent) // wrapped in try/catch -> DATA_PARSE_ERROR
  if (!Array.isArray(parsed)) {
    const wrapped = new Error('Student data file must contain a JSON array.')
    wrapped.code = 'DATA_FORMAT_ERROR'
    throw wrapped
  }
  return parsed
}
```

**Stream pipeline copy ([streams-demo.js](./backend/examples/streams-demo.js#L35-L41)):**

```js
await pipeline(createReadStream(sourceFile), createWriteStream(outputFile))
const [originalContent, copiedContent] = await Promise.all([
  readFile(sourceFile, 'utf8'),
  readFile(outputFile, 'utf8'),
])
const matches = originalContent === copiedContent
```

## Read-Only Student JSON API

All endpoints return `application/json; charset=utf-8`. Only `GET` is allowed on known routes (other methods return `405 Method Not Allowed` with `Allow: GET`).

| Method | Endpoint | Status Codes | Description |
|---|---|---|---|
| `GET` | `/` | `200` | Server metadata, Node.js version, mode (`read-only`), endpoint list |
| `GET` | `/health` | `200` | Returns `{ "status": "UP" }` |
| `GET` | `/api/students` | `200`, `400` | Returns all 5 fictional students; supports `?department=&search=` |
| `GET` | `/api/students/summary` | `200` | Dynamically computed count, department breakdown, average/highest/lowest marks |
| `GET` | `/api/students/:studentId` | `200`, `400`, `404` | Single student by numeric ID (`400` non-numeric, `404` unknown) |
| `GET` | `/api/unknown` | `404` | JSON Not Found error |
| `POST` | `/api/students` | `405` | JSON Method Not Allowed with `Allow: GET` header |

### Sample Response (`GET /api/students/101`)

```json
{
  "studentId": 101,
  "studentName": "Arjun Kumar",
  "department": "CSE",
  "email": "arjun@example.com",
  "marks": 92
}
```

### Sample Error Response (`GET /api/students/abc` → `400 Bad Request`)

```json
{
  "error": "Bad Request",
  "message": "Invalid student ID \"abc\". Student ID must be a positive integer."
}
```

## Postman Collection & Newman Verification

- **Export file:** [Day-21-NodeJS.postman_collection.json](./postman/Day-21-NodeJS.postman_collection.json)
- **Format:** Postman Collection v2.1 (`https://schema.getpostman.com/json/collection/v2.1.0/collection.json`)
- **Collection variable:** `baseUrl` = `http://localhost:3000`
- **Folders (13 requests, 30 assertions):**
  - `System & Health` (2): `GET /`, `GET /health`
  - `Students API` (9): all students, valid ID `101`, unknown ID `999`, invalid ID `abc`, department `CSE`, search `arjun`, combined filter `CSE + rahul`, empty search `nomatchxyz`, `GET /api/students/summary`
  - `Error Handling` (2): `GET /api/unknown`, `POST /api/students` (`405` + `Allow: GET`)
- **Credentials/tokens:** None included (verified clean).

### Import & Execution

1. Open Postman → **Import** → select `postman/Day-21-NodeJS.postman_collection.json`.
2. Confirm collection variable `baseUrl` is set to `http://localhost:3000`.
3. Ensure the Node.js backend is running (`npm start` in `backend/`).
4. Run via Postman Collection Runner or CLI with Newman:

```powershell
npx --yes newman run "postman/Day-21-NodeJS.postman_collection.json" `
  --reporters "cli,json" `
  --reporter-json-export "postman/results/newman-report.json" `
  --color off
```

### Saved Execution Reports

- [newman-report.json](./postman/results/newman-report.json)
- [newman-summary.txt](./postman/results/newman-summary.txt)

**Actual Newman Result:** `13/13` requests, `30/30` assertions, `0` failed, `1702ms` total duration, `19ms` average response time (`min: 4ms`, `max: 156ms`).

> **Postman workspace & UI screenshot note:** No Postman MCP/workspace plugin is connected in this environment, so collection synchronization with a cloud Postman workspace was not performed and native Postman desktop UI per-request screenshots could not be captured. The exported Collection v2.1 file was validated structurally and executed end-to-end with Newman.

## Verification Results

### 1. Automated Backend Tests (`npm test` via `node:test`)

- **3 suites, 22/22 passed, 0 failed** (`947.61ms` latest run):
  - `Student Service (unit tests)` — 9/9 passed (load, lookup by ID, unknown ID, department filter, case-insensitive search, combined filters, empty match, dynamic summary, malformed JSON throws instead of returning `[]`).
  - `Native Node.js HTTP Server (integration tests)` — 10/10 passed (`/`, `/health`, `/api/students`, `/api/students/101`, `999`→404, `abc`→400, `/api/students/summary`, `/unknown`→404, `POST`→405 + `Allow: GET`, malformed JSON→500 without stack trace).
  - `Node.js Core Fundamentals (Buffer, Streams, FS)` — 3/3 passed (Unicode byte length, byte-for-byte stream pipeline copy, async `fs/promises` lifecycle).

### 2. Frontend Build & Lint

- `npm ci`: 139 packages installed, 0 vulnerabilities (ESLint 9 deprecation notice printed as expected for `eslint@9.39.5`).
- `npm run lint`: Exit `0` (0 errors, 0 warnings).
- `npm run build`: Exit `0` (`vite v8.4.6`, clean production bundle).

### 3. Live Browser E2E Verification (`21/21 PASS`, `0` unexpected console errors)

| Test ID | Area | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| `HOME1` | Routing | Home page renders cleanly | `/` | PASS |
| `PR-/students` | ProtectedNested | Guest `/students` redirects to `/login` | `/login` | PASS |
| `PR-/students/register` | ProtectedNested | Guest `/students/register` redirects to `/login` | `/login` | PASS |
| `PR-/students/summary` | ProtectedNested | Guest `/students/summary` redirects to `/login` | `/login` | PASS |
| `PR-/students/101` | ProtectedNested | Guest `/students/101` redirects to `/login` | `/login` | PASS |
| `PR-RETURN` | ProtectedNested | Login returns directly to `/students/101` | `/students/101 \| Arjun Kumar` | PASS |
| `BC1` | Navigation | Breadcrumbs show `Home > Students > Arjun Kumar` | `Home>Students>Arjun Kumar` | PASS |
| `NR1` | NestedRouting | `StudentLayout` renders directory (5 cards) | `true` | PASS |
| `NR2` | NestedRouting | `/students/summary` renders average `86.4` | `/students/summary \| 86.4` | PASS |
| `NR3` | NestedRouting | `/students/register` renders registration form | `/students/register` | PASS |
| `DR-NEW` | DynamicRouting | New student link opens `/students/00887766` with `Not Assigned` marks | `/students/00887766 \| Not Assigned` | PASS |
| `DR-404` | DynamicRouting | Unknown ID `999` renders Student Not Found | `true` | PASS |
| `DR-400` | DynamicRouting | Invalid ID renders Invalid Student ID | `true` | PASS |
| `DR-BACK` | Navigation | Back to Student Directory navigates to `/students` | `/students` | PASS |
| `API-LIVE` | NodeLab | Live API Summary returns `200` with 5 students & `86.4` avg | `ok=true` | PASS |
| `API-ERR` | NodeLab | Error state and Retry recovery work | `err=true, retryOk=true` | PASS |
| `R-desktop1440` | Responsive | No horizontal overflow at 1440px | `1425/1425` | PASS |
| `R-laptop1024` | Responsive | No horizontal overflow at 1024px | `1009/1009` | PASS |
| `R-tablet768` | Responsive | No horizontal overflow at 768px | `753/753` | PASS |
| `R-mobile390` | Responsive | No horizontal overflow at 390px | `390/390` | PASS |
| `B1` | Console | 0 unexpected console errors, 0 exceptions | `errors=0, exceptions=0` | PASS |

## Screenshot Index

### Frontend (`screenshots/frontend/` — 18 PNGs)

| # | File | Description |
|---|---|---|
| 1 | [01-home-page.png](./screenshots/frontend/01-home-page.png) | Home page with Day 21 eyebrow, portal summary, and Node.js Lab button |
| 2 | [02-nested-student-layout.png](./screenshots/frontend/02-nested-student-layout.png) | Persistent `StudentLayout` header, breadcrumbs, shared summary, and sub-nav |
| 3 | [03-student-directory.png](./screenshots/frontend/03-student-directory.png) | Student directory index route with search, filters, and `View Profile` links |
| 4 | [04-nested-registration-page.png](./screenshots/frontend/04-nested-registration-page.png) | Nested `/students/register` controlled/uncontrolled registration route |
| 5 | [05-student-summary-page.png](./screenshots/frontend/05-student-summary-page.png) | Nested `/students/summary` route showing dynamic summary (`86.4` average) |
| 6 | [06-dynamic-student-profile.png](./screenshots/frontend/06-dynamic-student-profile.png) | Dynamic profile route `/students/101` for Arjun Kumar |
| 7 | [07-student-profile-breadcrumbs.png](./screenshots/frontend/07-student-profile-breadcrumbs.png) | Breadcrumb trail `Home > Students > Arjun Kumar` |
| 8 | [08-student-not-found.png](./screenshots/frontend/08-student-not-found.png) | `404 Student Not Found` state for unknown ID |
| 9 | [09-protected-nested-route.png](./screenshots/frontend/09-protected-nested-route.png) | Guest redirect from nested student route to `/login` |
| 10 | [10-login-return-to-profile.png](./screenshots/frontend/10-login-return-to-profile.png) | Post-login redirect back to requested `/students/101` |
| 11 | [11-newly-registered-student-profile.png](./screenshots/frontend/11-newly-registered-student-profile.png) | Newly registered student profile showing `Not Assigned` marks |
| 12 | [12-nodejs-learning-lab.png](./screenshots/frontend/12-nodejs-learning-lab.png) | `/node-lab` page overview and endpoint documentation |
| 13 | [13-live-api-response.png](./screenshots/frontend/13-live-api-response.png) | Live `fetch` API explorer returning `200 OK` JSON response |
| 14 | [14-api-error-state.png](./screenshots/frontend/14-api-error-state.png) | Error state handling with Retry button |
| 15 | [15-responsive-tablet.png](./screenshots/frontend/15-responsive-tablet.png) | Tablet responsive layout (`768px`, Day 21 eyebrow verified) |
| 16 | [16-responsive-mobile.png](./screenshots/frontend/16-responsive-mobile.png) | Mobile responsive layout (`390px`, Day 21 eyebrow verified) |
| 17 | [17-browser-console.png](./screenshots/frontend/17-browser-console.png) | Live Chrome `localhost:5173` alongside DevTools Console (`No issues`) |
| 18 | [18-production-build.png](./screenshots/frontend/18-production-build.png) | Terminal output of `day-21-react-frontend` lint and production build |

### Backend (`screenshots/backend/` — 8 PNGs)

| # | File | Description |
|---|---|---|
| 1 | [01-node-server-running.png](./screenshots/backend/01-node-server-running.png) | Native Node.js HTTP server running on `http://localhost:3000` |
| 2 | [02-npm-scripts.png](./screenshots/backend/02-npm-scripts.png) | `backend/package.json` npm scripts overview |
| 3 | [03-node-modules-demo.png](./screenshots/backend/03-node-modules-demo.png) | `npm run demo:modules` execution output |
| 4 | [04-buffer-demo.png](./screenshots/backend/04-buffer-demo.png) | `npm run demo:buffer` execution output (ASCII vs UTF-8 bytes) |
| 5 | [05-streams-demo.png](./screenshots/backend/05-streams-demo.png) | `npm run demo:streams` chunking and pipeline copy verification |
| 6 | [06-filesystem-demo.png](./screenshots/backend/06-filesystem-demo.png) | `npm run demo:fs` async `node:fs/promises` execution output |
| 7 | [07-node-test-results.png](./screenshots/backend/07-node-test-results.png) | `npm test` showing 22/22 passed across 3 suites |
| 8 | [08-student-json-response.png](./screenshots/backend/08-student-json-response.png) | Live JSON response from `/api/students` |

### Postman / Newman (`screenshots/postman/` — 1 PNG)

| # | File | Description |
|---|---|---|
| 1 | [01-newman-collection-runner.png](./screenshots/postman/01-newman-collection-runner.png) | Newman CLI runner summary (`13` requests, `30` assertions, `0` failed) |

## Concepts Learned

- Structuring multi-view React dashboards with **nested routes** and `<Outlet />` so shared layout chrome, breadcrumbs, and summary cards stay mounted.
- Reading **dynamic URL parameters** via `useParams()` with explicit format validation and `400`/`404` UI states.
- Preserving **safe deep-link redirects** across `ProtectedRoute` and `LoginPage`.
- Building a **zero-framework HTTP server** with `node:http`, proper status codes, `Allow: GET` headers, restricted dev CORS, and graceful shutdown.
- Working directly with **ES modules**, **Buffers**, **Streams (`pipeline`)**, **asynchronous `fs/promises`**, and Node's built-in **`node:test`** runner.
- Verifying APIs programmatically with **Postman Collection v2.1** and **Newman**.

## Known Limitations

- Frontend authentication (`AuthContext`) is simulated and intended solely for learning; it is not a substitute for server-side authentication or authorization.
- Newly registered students live in React memory only and are cleared on full browser refresh; the main registration flow is intentionally decoupled from the read-only Node.js server.
- Backend `students.json` is static and read-only (`POST`/`PUT`/`DELETE` return `405`). Full CRUD backend integration is planned for Day 22.
- `eslint@9.39.5` prints a deprecation warning during `npm ci` (0 vulnerabilities).
- Cloud Postman workspace synchronization and native Postman desktop UI per-request screenshots are unavailable in this environment because no Postman plugin is connected.
