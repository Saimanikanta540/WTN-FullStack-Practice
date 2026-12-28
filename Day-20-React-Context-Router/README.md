# Day-20 — Context API and React Router

Transforming the Day-19 **Student Management System** into a clean, multi-page academic portal using **React Router DOM v7**, **Context API** (`AuthContext`, `StudentContext`, `CourseContext`) with custom hooks, simulated demo authentication persisted safely in `sessionStorage`, and a real `ProtectedRoute` guard protecting `/students`.

---

## Day-20 Title and Objective

**Title:** Context API and React Router  
**Objective:** Architect a multi-page React application with client-side routing (`BrowserRouter`, `Routes`, `Route`, `Link`, `NavLink`, `Navigate`, `useNavigate`, `useLocation`), eliminate prop drilling with three focused React contexts and custom hooks, implement simulated demo login/logout with `sessionStorage` persistence (without passwords), protect `/students`, and move all earlier exercises cleanly into `/learning-lab`.

---

## All Five Mandatory Wipro Exercises

1. **Exercise 1 — Create Application Pages (`src/pages/`):** Created `HomePage`, `StudentsPage` (protected), `CoursesPage`, `AboutPage`, `LoginPage`, `LearningLabPage`, and `NotFoundPage`.
2. **Exercise 2 — React Router Navigation:** Flat client-side routing using `react-router-dom` v7 APIs (no deprecated `Switch` or `Redirect`), active `NavLink` highlighting, Back/Forward support, direct URLs, and 404 fallback (`*`).
3. **Exercise 3 — Context API (`StudentContext` + `CourseContext`):** Shared student registrations and course catalog lifted into dedicated providers with custom hooks (`useStudents`, `useCourses`) that throw helpful errors if used outside their provider.
4. **Exercise 4 — User Authentication Context (`AuthContext`):** Simulated frontend authentication using fictional demo credentials (`student@example.com` / `Student@123`), `useAuth()`, `sessionStorage` persistence with structural JSON validation, and zero password storage.
5. **Exercise 5 — Protected Routes (`src/routes/ProtectedRoute.jsx`):** Guards `/students`, redirects guests to `/login` with `state={{ from: location }}`, validates safe internal redirect paths (`safeRedirect.js`), and restores intended destination upon login.

> **Backend & Postman Note:** Frontend-only exercise. No Spring Boot microservices, MySQL, Kafka, Eureka, API Gateway, Axios, JWT, Spring Security, Redux, Zustand, or Postman collections are used. Nested routing and Node.js are introduced on Day 21; Spring Boot API integration begins on Day 22.

---

## Technologies & Dependency Versions

- **Node.js:** `v24.14.0`
- **npm:** `11.5.2`
- **React / React DOM:** `19.3.1`
- **React Router DOM:** `7.18.8`
- **Vite:** `8.4.6` (`@vitejs/plugin-react`: `6.4.0`)
- **ESLint:** `9.39.5`
- **Plain CSS3** (custom properties, CSS Grid, Flexbox, responsive mobile menu) and **HTML5**

---

## Installation & Execution Instructions

```powershell
cd Day-20-React-Context-Router
npm ci          # Install exact locked dependencies including react-router-dom
npm run lint    # Run ESLint checks
npm run build   # Build production bundle into dist/
npm run dev     # Start dev server (default port 5173; falls back to 5174 if occupied)
```

> During live verification, port `5173` was occupied by the separate `Day-19-React-HOC-Render-Props` Vite dev server (`PID 26552`), so Vite served Day-20 at **`http://localhost:5174/`**.

---

## Route Configuration Table

| Route | Page Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | `HomePage.jsx` | Public | Dynamic summary from `StudentContext`, `CourseContext`, `AuthContext`, quick links |
| `/students` | `StudentsPage.jsx` | **Protected** | Guarded by `ProtectedRoute`; search, directory, details, Controlled/Uncontrolled registration |
| `/courses` | `CoursesPage.jsx` | Public | Five courses via `CourseContext`, `SearchProvider` search & department filter |
| `/about` | `AboutPage.jsx` | Public | Project overview, Day-20 objectives, architecture & limitations |
| `/login` | `LoginPage.jsx` | Public | Demo sign-in form with autofill, show/hide password, validation; redirects if already signed in |
| `/learning-lab` | `LearningLabPage.jsx` | Public | Archive of Days 16–19 demos (HOC, Logger, Render Props, Counter, MarksCalc, Events, Refs, Lifecycle) |
| `*` | `NotFoundPage.jsx` | Public | Clean 404 screen showing requested path and `Return Home` link |

> **SPA Deployment Fallback Note:** Because `BrowserRouter` uses clean HTML5 History URLs (`/students`, `/courses`, etc.), production hosting servers (Nginx, Netlify, Vercel, Apache) must configure an SPA fallback rewriting unknown paths to `index.html` so direct URL navigation and refreshes work correctly.

---

## React Router APIs Explained

- **`BrowserRouter`:** Wraps the application in `src/main.jsx` to synchronize UI with the browser URL via the History API.
- **`Routes` & `Route`:** Match the current pathname against route definitions and render the corresponding page element.
- **`Link` vs. `NavLink`:** Both perform client-side navigation without full-page reloads. `NavLink` additionally provides `{ isActive }` so the active route link can be highlighted (`nav-link--active`).
- **`useNavigate`:** Enables programmatic navigation after events such as successful login (`navigate(redirectTo, { replace: true })`) or logout (`navigate('/login', { replace: true })`).
- **`useLocation`:** Reads the current route object (`pathname`, `state`) to preserve the originally requested protected destination and display the invalid path on the 404 page.
- **`Navigate`:** Declaratively redirects inside JSX (`ProtectedRoute` redirecting guests to `/login`, and `LoginPage` redirecting already-authenticated users).

---

## Context API Explained

React's Context API (`createContext` + `Provider` + `useContext`) shares data across distant components without **prop drilling** (passing props through intermediate components that do not use them).

### Context Architecture

Each context cleanly separates declaration, provider logic, and consumer hook:

| Context | Declaration | Provider | Custom Hook | Responsibility |
| --- | --- | --- | --- | --- |
| Auth | `src/context/AuthContext.js` | `AuthProvider.jsx` | `useAuth.js` | Demo `user`, `isAuthenticated`, `login()`, `logout()`, safe `sessionStorage` sync |
| Students | `src/context/StudentContext.js` | `StudentProvider.jsx` | `useStudents.js` | 5 original students, in-memory `registeredStudents`, `registerStudent()`, derived counts |
| Courses | `src/context/CourseContext.js` | `CourseProvider.jsx` | `useCourses.js` | 5 courses, `departments`, `totalCourses`, `totalCredits` |

### Custom Hook Safety Guard (`useStudents.js`)

```jsx
function useStudents() {
  const context = useContext(StudentContext)
  if (!context) {
    throw new Error('useStudents must be used within a StudentProvider.')
  }
  return context
}
```

### Props vs. Context API

| Aspect | Props | Context API |
| --- | --- | --- |
| Scope | Direct parent-to-child | Any descendant beneath a Provider |
| Best suited for | Reusable UI components (`StudentCard`, `TextInput`) | Cross-page app state (`Auth`, `Students`, `Courses`) |
| Coupling | Very explicit, reusable everywhere | Tied to Provider; keep local form/search state out of Context |

---

## Demo Authentication, Session Persistence & Limitations

- **Fictional Demo Credentials:**
  - Email: `student@example.com`
  - Password: `Student@123`
- **Demo User Object:** `{ id: 1, name: 'Demo Student', email: 'student@example.com', role: 'STUDENT' }` (password is **never** included, logged, or saved).
- **Session Persistence (`sessionStorage`):** Restores only the validated demo user object across refreshes in the same tab. Malformed JSON or unexpected structures are safely discarded and cleared.
- **Registration Persistence vs. Auth Persistence:**
  - **Auth session:** Persists across refreshes in the same tab via `sessionStorage`; cleared on Logout.
  - **Newly registered students:** Kept in React `useState` inside `StudentProvider`. Persists across route navigation (`/students` → `/` → `/courses` → `/students`), **cleared on full browser refresh**.
- **Security Disclaimer:** Browser storage can be modified by users, and **`ProtectedRoute` is purely a frontend UI access control**. It does **not** establish a trusted identity or replace backend server-side authorization.

### `ProtectedRoute.jsx`

```jsx
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
```

---

## Diagrams

### Provider Hierarchy Diagram

```mermaid
flowchart TD
    SM["StrictMode"] --> BR["BrowserRouter"]
    BR --> AP["AuthProvider"]
    AP --> SP["StudentProvider"]
    SP --> CP["CourseProvider"]
    CP --> App["App"]
    App --> Layout["Header / Navbar & Footer"]
    App --> Routes["Routes (/, /students [Protected], /courses, /about, /login, /learning-lab, *)"]
```

### Authentication & Protected Route Workflow

```mermaid
flowchart LR
    Guest["Guest visits /students"] --> Guard{"isAuthenticated?"}
    Guard -->|No| Redirect["Navigate to /login (state.from = /students)"]
    Redirect --> Form["LoginPage (validation / Use Demo Credentials)"]
    Form -->|Valid| Session["AuthProvider sets user + safe sessionStorage"]
    Session --> Back["navigate('/students', replace: true)"]
    Guard -->|Yes| Dash["Render StudentsPage"]
    Dash --> Logout["Logout -> clear sessionStorage + navigate('/login', replace: true)"]
```

---

## Verification Test Matrix (28 / 28 PASS)

Executed live in headless Chrome CDP against `http://localhost:5174/`:

| ID | Area | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| CTX1 | Context | Home shows 5 students, 5 courses, 3 depts, Guest Mode | `5 / 5 / 3 / Guest Mode` | PASS |
| RT1 | Routing | `/courses` renders 5 courses, active link, no reload | `path=/courses, sameOrigin=true` | PASS |
| RT2 | Routing | `/about` renders `AboutPage` | `true` | PASS |
| RT3 | Routing | `/learning-lab` renders `LearningLabPage` | `true` | PASS |
| RG-D19 | Regression | HOC logger, Render Props (`4/0%`), Counter (`1`), MarksCalc (`PASS`) | All verified | PASS |
| RT4 | Routing | Browser Back (`/about`) & Forward (`/learning-lab`) | `/about`, `/learning-lab` | PASS |
| PR1–PR2 | ProtectedRoute | Nav & direct `/students` as guest redirect to `/login` | `/login` (mentions `/students`) | PASS |
| AU1–AU3 | Auth | Empty errors, invalid email, invalid password rejected | All rejected cleanly | PASS |
| AU4 | Auth | Demo autofill + Show/Hide password toggle | `text` / `password` | PASS |
| AU5 | Auth | Valid login → `/students`, no password in `sessionStorage` | `/students, noPw=true` | PASS |
| AU6 | Auth | Authenticated user visiting `/login` redirects to `/students` | `/students` | PASS |
| CTX2–CTX4 | Context | Registration updates Home (`6`), persists across routes | `6`, `count=1` | PASS |
| AU7 | Auth | Refresh restores demo session (in-memory reg resets to `0`) | `/students, Demo Student, 0` | PASS |
| AU8 | Auth | Logout clears `sessionStorage` & navigates to `/login` | `/login, cleared=true` | PASS |
| PR3 | ProtectedRoute | Browser Back after logout never exposes `/students` | `/courses, exposed=false` | PASS |
| PR4 | ProtectedRoute | Direct `/students` after logout redirects to `/login` | `/login` | PASS |
| AU9 | Auth | Malformed `sessionStorage` JSON rejected & cleared | `/login, cleared=true` | PASS |
| RT5 | Routing | Unknown URL renders 404 & `Return Home` returns `/` | `nf=true, returned=/` | PASS |
| R1–R4 | Responsive | `1440`, `1024`, `768`, `390` zero horizontal overflow | `1425`, `1009`, `753`, `390` | PASS |
| B1 | Console | `0` console errors/warnings, `0` exceptions | `0 / 0` | PASS |

---

## Screenshot Index

All **24** focused, genuine screenshots saved in `screenshots/`:

| # | File | Description |
| --- | --- | --- |
| 1 | [01-home-page.png](screenshots/01-home-page.png) | Clean Home page as Guest with summary cards & quick actions. |
| 2 | [02-navigation-active-link.png](screenshots/02-navigation-active-link.png) | Navbar with active `Courses` link and lock indicator on `Students`. |
| 3 | [03-courses-page.png](screenshots/03-courses-page.png) | `CoursesPage` displaying 5 courses from `CourseContext`. |
| 4 | [04-about-page.png](screenshots/04-about-page.png) | `AboutPage` detailing objectives, tech, limitations, and persistence. |
| 5 | [05-learning-lab.png](screenshots/05-learning-lab.png) | Dedicated `LearningLabPage` holding Day-16 to Day-19 demos. |
| 6 | [06-guest-protected-route.png](screenshots/06-guest-protected-route.png) | Guest redirected to `/login` requesting `/students`. |
| 7 | [07-login-page.png](screenshots/07-login-page.png) | Direct `/students` redirect displaying `LoginPage`. |
| 8 | [08-login-required-validation.png](screenshots/08-login-required-validation.png) | Required field validation on empty login submit. |
| 9 | [09-invalid-credentials.png](screenshots/09-invalid-credentials.png) | Rejection message on invalid password. |
| 10 | [10-successful-login.png](screenshots/10-successful-login.png) | Redirected to protected `/students` after valid demo login. |
| 11 | [11-protected-student-dashboard.png](screenshots/11-protected-student-dashboard.png) | Authenticated Student Dashboard summary, search & directory. |
| 12 | [12-authenticated-navbar.png](screenshots/12-authenticated-navbar.png) | Navbar displaying `Demo Student`, `Authenticated`, and `Logout`. |
| 13 | [13-context-student-registration.png](screenshots/13-context-student-registration.png) | Registering `Riya Sen` (`00334455`) into `StudentContext`. |
| 14 | [14-context-updated-home-summary.png](screenshots/14-context-updated-home-summary.png) | Home page dynamically reflecting `6` total students (`5 + 1`). |
| 15 | [15-context-data-after-navigation.png](screenshots/15-context-data-after-navigation.png) | Registered student preserved after navigating Home → Courses → Students. |
| 16 | [16-session-after-refresh.png](screenshots/16-session-after-refresh.png) | Demo session restored after full page refresh on `/students`. |
| 17 | [17-logout.png](screenshots/17-logout.png) | State after Logout (session cleared, redirected to `/login`). |
| 18 | [18-protected-route-after-logout.png](screenshots/18-protected-route-after-logout.png) | Direct `/students` attempt after logout redirected to `/login`. |
| 19 | [19-not-found-page.png](screenshots/19-not-found-page.png) | Custom 404 Not Found page for `/unknown-route-xyz`. |
| 20 | [20-day19-regression.png](screenshots/20-day19-regression.png) | Day-19 Render Props regression verified inside Learning Lab. |
| 21 | [21-responsive-tablet.png](screenshots/21-responsive-tablet.png) | Responsive tablet layout (`768px`) with collapsible `Menu` button. |
| 22 | [22-responsive-mobile.png](screenshots/22-responsive-mobile.png) | Responsive mobile layout (`390px`, zero horizontal overflow). |
| 23 | [23-browser-console.png](screenshots/23-browser-console.png) | Live Chrome window on `localhost:5174` with DevTools Console (`No issues`). |
| 24 | [24-production-build.png](screenshots/24-production-build.png) | PowerShell terminal showing versions, clean `npm run lint`, and `npm run build`. |

---

## Concepts Learned

- Organizing a large React dashboard into focused multi-page routes with `react-router-dom` v7.
- Separating Context declaration, Provider state logic, and custom safety-guarded hooks.
- Preventing unnecessary prop drilling and keeping page-local UI state outside Context.
- Implementing safe simulated `sessionStorage` persistence without storing passwords or tokens.
- Building a reusable `ProtectedRoute` guard with validated internal redirect paths.

---

## Remaining Limitations

- Simulated frontend authentication only (no JWT, Spring Security, or server-side authorization).
- Student registrations live in memory inside `StudentProvider` and clear on full browser refresh (backend integration begins on Day 22).
- `BrowserRouter` requires SPA fallback configuration on production web servers for direct deep links.
- Port `5173` was occupied by Day-19's Vite dev server, so Day-20 ran on `http://localhost:5174/`.
- `npm ci` reports a deprecation warning for `eslint@9.39.5` (0 vulnerabilities, exit code `0`).
