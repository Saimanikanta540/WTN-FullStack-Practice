# Day-15 — Introduction to React, Project Setup, Components and JSX

A clean, beginner-friendly **Student Management System** dashboard built with React, Vite, JavaScript (ES6+), JSX, and plain CSS. This exercise starts the React frontend phase of the Wipro TalentNext FullStack Practice repository after completing the backend phase (Day-01 through Day-14).

---

## Exercise Objective

Understand React project structure, JSX syntax, functional components, reusable components, basic props, list rendering with stable keys, and component composition by building a responsive static Student Management UI without backend API integration or React state hooks.

---

## Wipro Exercise Requirements

- Scaffold a React + Vite JavaScript project in `Day-15-React-Components/` (no TypeScript, no deprecated Create React App).
- Use plain CSS3 only (no Tailwind CSS, Bootstrap, Material UI, Redux, React Router, Axios, or external UI libraries).
- Create six functional components under `src/components/`: `Header`, `Welcome`, `StudentList`, `StudentCard`, `StudentDetails`, and `Footer`.
- Store five fictional student records in `src/data/students.js` matching the backend student model (`studentId`, `studentName`, `department`, `email`, `marks`).
- Render the five student cards dynamically with JavaScript `map()` and stable `studentId` keys.
- Compute dashboard summary values dynamically (`Total Students: 5`, `Total Departments: 3`, `Average Marks: 86.4`).
- Display detailed static information for one predefined student in `StudentDetails.jsx`.
- Do not introduce `useState`, `useEffect`, `useRef`, or Context API during Day 15.
- Do not modify Day-01 through Day-14 or the capstone project.
- Verify ESLint, production build, dev server, console cleanliness, and responsive layouts (1440px, 1024px, 768px, 390px).
- Capture genuine browser and terminal screenshots under `screenshots/`.

> **Postman Note:** No Postman collection is required for Day 15 because this exercise contains no REST API integration, database calls, or backend services.

---

## Core Concepts Explained

### Introduction to React

React is a JavaScript library for building user interfaces out of small, self-contained pieces called **components**. Instead of manually querying and mutating the DOM, you describe what the UI should look like for a given set of data, and React efficiently updates the browser DOM to match.

### Introduction to Vite

Vite is a fast modern frontend build tool and development server. During development, it serves native ES modules directly to the browser with near-instant startup and Hot Module Replacement (HMR). For production, it bundles and optimizes JavaScript, CSS, and assets into `dist/`.

### JSX Explanation

JSX (JavaScript XML) is a syntax extension that lets you write HTML-like markup directly inside JavaScript files. Vite compiles JSX into standard JavaScript function calls before the browser runs it.

Key JSX features used in this project:

- `className` instead of HTML's `class` attribute.
- Curly braces `{...}` to embed JavaScript expressions and variables.
- Self-closing tags such as `<StudentCard ... />` and `<div className="progress-fill" />`.
- Dynamic inline styles such as `style={{ width: `${marks}%` }}`.

### Functional Components

A functional component is a plain JavaScript function whose name starts with a capital letter (PascalCase) and returns JSX representing a portion of the UI. Each component lives in its own module and is exported for reuse.

### Reusable Components

A reusable component defines a single visual pattern once and accepts different data inputs so it can render many instances consistently. In this exercise, `StudentCard.jsx` is defined once and rendered five times with different student records.

**Why reusable components are useful:**

- **Less duplication:** Layout, accessibility attributes, and marks progress bar logic are written once instead of copied five times.
- **Easier maintenance:** Updating card spacing or typography in `StudentCard.jsx` updates every student card automatically.
- **Consistent UI:** Every student record follows the same hierarchy, alignment, and contrast standards.
- **Better readability:** Parent components like `StudentList.jsx` stay concise and focused on data orchestration.

### Component Composition

Component composition is the practice of combining smaller, focused components inside larger layout components to form a full application. `App.jsx` composes `Header`, `Welcome`, `StudentList`, `StudentDetails`, and `Footer`, while `StudentList` composes five `StudentCard` components.

### Basic Props Explanation

Props (short for *properties*) are read-only inputs passed from a parent component to a child component as JSX attributes. In this project, `StudentList.jsx` passes each student object to `StudentCard.jsx` via the `student` prop:

```jsx
<StudentCard key={student.studentId} student={student} />
```

Inside `StudentCard.jsx`, the prop is destructured from the function parameter:

```jsx
function StudentCard({ student }) {
  const { studentId, studentName, department, email, marks } = student
  // ...
}
```

### Difference Between a React Component and an Ordinary HTML Element

| Aspect | Ordinary HTML Element (`<article>`, `<div>`) | React Component (`<StudentCard />`) |
| --- | --- | --- |
| Naming | Lowercase built-in browser tags | PascalCase JavaScript functions |
| Logic & data | Static markup only | Can contain JavaScript variables, calculations, helper calls, and expressions |
| Reusability | Must duplicate structure to repeat | Defined once, rendered many times with different props |
| Encapsulation | Structure and formatting repeated inline | Groups markup, structure, and presentation rules into one reusable module |
| Rendering | Parsed directly by the browser | Invoked by React and transformed into real DOM elements |

### Why Stable Keys Are Required When Rendering Lists

When rendering an array of elements with `map()`, React requires a unique, stable `key` prop on each sibling element:

```jsx
{students.map((student) => (
  <StudentCard key={student.studentId} student={student} />
))}
```

Keys let React uniquely identify which list items stayed the same, moved, were added, or were removed across renders. Using a stable domain identifier like `student.studentId` (101–105) avoids subtle reconciliation bugs that can happen when relying on array indexes (especially if the list is later sorted, filtered, or updated in upcoming exercises).

---

## React Project Structure

```text
Day-15-React-Components/
├── public/
│   └── favicon.svg
├── screenshots/
│   ├── 01-react-dashboard-desktop.png
│   ├── 02-welcome-component.png
│   ├── 03-student-list.png
│   ├── 04-student-card.png
│   ├── 05-student-details.png
│   ├── 06-responsive-tablet.png
│   ├── 07-responsive-mobile.png
│   ├── 08-browser-console.png
│   └── 09-production-build.png
├── src/
│   ├── components/
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── StudentCard.jsx
│   │   ├── StudentDetails.jsx
│   │   ├── StudentList.jsx
│   │   └── Welcome.jsx
│   ├── data/
│   │   └── students.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```

### Purpose of Key Files and Folders

| Path | Purpose |
| --- | --- |
| `package.json` | Defines project metadata, npm scripts (`dev`, `build`, `lint`, `preview`), runtime dependencies (`react`, `react-dom`), and development dependencies (`vite`, `eslint`, plugins). |
| `package-lock.json` | Locks the exact resolved dependency tree and package versions so installs remain deterministic across machines. |
| `index.html` | Single HTML entry page served by Vite. Defines the document title, favicon, viewport metadata, `<div id="root"></div>`, and loads `/src/main.jsx` as an ES module. |
| `vite.config.js` | Configures Vite plugins (`@vitejs/plugin-react`) and the development server default port (`5173`). |
| `eslint.config.js` | Flat ESLint configuration enforcing JavaScript, JSX, React Hooks, and React Refresh rules across `src/` while ignoring `dist` and `screenshots`. |
| `public/` | Holds static assets copied verbatim to the build output root (contains the custom `favicon.svg` badge for the app). |
| `src/` | Contains all React application source code, components, sample data, and stylesheets processed by Vite. |
| `src/main.jsx` | JavaScript entry point that imports global CSS and mounts the root React `<App />` component inside `<StrictMode>` onto the DOM `#root` element. |
| `src/App.jsx` | Top-level application component composing `Header`, `Welcome`, `StudentList`, `StudentDetails`, and `Footer`. |
| `src/App.css` | Component-level layout, card, progress bar, header, footer, and responsive media query styles using CSS Grid and Flexbox. |
| `src/index.css` | Global CSS reset, palette custom properties (`--color-primary`, `--color-accent`, etc.), typography, and focus-visible rules. |

### How `main.jsx` Renders `App.jsx` into `#root`

1. The browser loads `index.html`, which provides an empty mount container:
   ```html
   <div id="root"></div>
   <script type="module" src="/src/main.jsx"></script>
   ```
2. `src/main.jsx` imports `StrictMode`, `createRoot` from `react-dom/client`, global styles from `./index.css`, and the root component `App` from `./App.jsx`.
3. `createRoot(document.getElementById('root'))` attaches React to that HTML element.
4. `.render(<StrictMode><App /></StrictMode>)` renders the `App` component tree into `#root` while enabling React development-only checks for common mistakes.

---

## Component Hierarchy Diagram

```mermaid
flowchart TD
    App["App"]
    Header["Header"]
    Main["main"]
    Welcome["Welcome (incl. 3 Summary Cards)"]
    StudentList["StudentList"]
    Card1["StudentCard (#101 Arjun Kumar)"]
    Card2["StudentCard (#102 Priya Sharma)"]
    Card3["StudentCard (#103 Rahul Varma)"]
    Card4["StudentCard (#104 Ananya Reddy)"]
    Card5["StudentCard (#105 Kiran Rao)"]
    StudentDetails["StudentDetails (#101)"]
    Footer["Footer"]

    App --> Header
    App --> Main
    App --> Footer
    Main --> Welcome
    Main --> StudentList
    Main --> StudentDetails
    StudentList --> Card1
    StudentList --> Card2
    StudentList --> Card3
    StudentList --> Card4
    StudentList --> Card5
```

### Component Responsibilities

| Component | File | Responsibility |
| --- | --- | --- |
| `Header` | `src/components/Header.jsx` | Displays the `SM` brand mark, `Student Management System` title, `Day 15` badge, `Wipro TalentNext frontend practice` subtitle, and responsive section anchor links (`Welcome`, `Students`, `Details`). |
| `Welcome` | `src/components/Welcome.jsx` | Displays the welcome heading, description, a sample student snapshot rendered via JSX expressions, and the three dynamically calculated dashboard summary cards (`Total Students`, `Total Departments`, `Average Marks`). |
| `StudentList` | `src/components/StudentList.jsx` | Imports the `students` array and maps over it to render five reusable `StudentCard` components with `key={student.studentId}`. |
| `StudentCard` | `src/components/StudentCard.jsx` | Reusable card accepting a `student` prop; displays initials avatar, student name, ID, department badge, email, marks, and an accessible CSS progress indicator. |
| `StudentDetails` | `src/components/StudentDetails.jsx` | Renders a detailed static profile view for one predefined student (`students[0]`, Arjun Kumar — ID 101), including derived performance standing and a large marks progress bar. |
| `Footer` | `src/components/Footer.jsx` | Displays `WTN FullStack Practice`, `Student Management System`, and `Day 15 — React Components`. |

---

## Sample Student Data

Defined in `src/data/students.js` (fictional records using `example.com` email addresses; matches the Day-14 backend student model fields):

| Student ID | Student Name | Department | Email | Marks |
| --- | --- | --- | --- | --- |
| 101 | Arjun Kumar | CSE | `arjun@example.com` | 92 |
| 102 | Priya Sharma | ECE | `priya@example.com` | 88 |
| 103 | Rahul Varma | CSE | `rahul@example.com` | 85 |
| 104 | Ananya Reddy | IT | `ananya@example.com` | 91 |
| 105 | Kiran Rao | CSE | `kiran@example.com` | 76 |

**Dynamic Summary Calculations:**

- **Total Students:** `students.length` → `5`
- **Total Departments:** `new Set(students.map((student) => student.department)).size` → `3` (`CSE`, `ECE`, `IT`)
- **Average Marks:** `(students.reduce((sum, student) => sum + student.marks, 0) / students.length).toFixed(1)` → `86.4` (`432 / 5`)

---

## JSX Code Examples

### Dynamic Summary Calculation & Rendering (`Welcome.jsx`)

```jsx
const totalStudents = students.length
const totalDepartments = new Set(students.map((student) => student.department)).size
const totalMarks = students.reduce((sum, student) => sum + student.marks, 0)
const averageMarks = (totalMarks / totalStudents).toFixed(1)
```

### Array Mapping with Stable Keys (`StudentList.jsx`)

```jsx
<div className="student-grid">
  {students.map((student) => (
    <StudentCard key={student.studentId} student={student} />
  ))}
</div>
```

### Accessible CSS Marks Progress Indicator (`StudentCard.jsx`)

```jsx
<div
  className="progress-track"
  role="progressbar"
  aria-valuenow={marks}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-label={`${studentName} marks: ${marks} out of 100`}
>
  <div className={`progress-fill ${progressClass}`} style={{ width: `${marks}%` }} />
</div>
```

---

## Technologies Used

- **React** (`19.3.1`) and **React DOM** (`19.3.1`)
- **JavaScript (ES6+)** and **JSX**
- **Vite** (`8.4.6`) with `@vitejs/plugin-react` (`6.4.0`)
- **HTML5** (semantic landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<dl>`, `<footer>`)
- **CSS3** (plain CSS custom properties, CSS Grid, Flexbox, responsive media queries)
- **ESLint** (`9.39.5`)
- **Node.js** (`v24.14.0`) and **npm** (`11.5.2`)

---

## Design & Responsive Layout

Color palette tokens configured in `src/index.css`:

- Primary: `#17263D`
- Accent: `#5276BD`
- Background: `#F4F6FA`
- Card background: `#FFFFFF`
- Secondary text: `#4E5F76` / `#64748B`
- Border: `#E2E8F0`

Responsive breakpoints in `src/App.css`:

- **Desktop (`1440px`):** Two-column welcome panel, 3-column summary grid, 3-column student directory grid, 3-column details grid.
- **Laptop (`1024px`):** Single-column stacked welcome panel, 2-column student directory grid, 2-column details grid.
- **Tablet (`768px`):** Compact header with wrapped navigation links, 3-column summary strip, 2-column student cards and details grid, stacked footer.
- **Mobile (`390px` / `<= 560px`):** Single-column cards, summary metrics, sample metadata, and details items with zero horizontal overflow.

No non-functional buttons were added; header links are genuine in-page anchor links targeting `#welcome`, `#students`, and `#student-details`.

---

## Setup & Execution Instructions

### 1. Install Dependencies

```bash
cd Day-15-React-Components
npm install
```

### 2. Run ESLint

```bash
npm run lint
```

### 3. Start the Development Server

```bash
npm run dev
```

Vite is configured to use port `5173` by default (`vite.config.js`). If another Vite server is already occupying port `5173`, Vite automatically falls back to the next free port (during verification, port `5173` was occupied by the separate `Capstone-Project` Vite dev server, so Day-15 ran at `http://localhost:5174/`).

### 4. Build for Production

```bash
npm run build
```

To preview the production bundle locally:

```bash
npm run preview
```

---

## Verified Execution Results

| Check | Result |
| --- | --- |
| Node.js version | `v24.14.0` |
| npm version | `11.5.2` |
| React / React DOM | `19.3.1` |
| Vite | `8.4.6` |
| ESLint | `9.39.5` |
| `npm install` | Added 135 packages, `0` vulnerabilities |
| `npm run lint` | Passed (`eslint .`, exit code `0`, 0 errors, 0 warnings) |
| `npm run build` | Passed (`vite build`, 24 modules transformed, `dist/` built in ~146 ms–163 ms, exit code `0`) |
| Build outputs | `dist/index.html` (`0.48 kB`), `dist/assets/index-DIraHsaS.css` (`10.87 kB`), `dist/assets/index-DgoDQGfW.js` (`227.02 kB`) |
| Dev server URL | `http://localhost:5174/` (port `5173` configured default was occupied by `Capstone-Project` Vite server) |
| Components rendered | All 6 (`Header`, `Welcome`, `StudentList`, `StudentCard`, `StudentDetails`, `Footer`) |
| Student card count | `5` (unique IDs: `101`, `102`, `103`, `104`, `105`) |
| Summary calculations | Total Students: `5`, Total Departments: `3`, Average Marks: `86.4` |
| `StudentDetails` record | Arjun Kumar (`101`, `CSE`, `arjun@example.com`, `92 / 100`, `A+ (Distinction)`) |
| Dead buttons | `0` |
| Browser console | `0` errors, `0` warnings, `0` missing React key warnings (only Vite debug messages and React DevTools info banner) |
| Desktop (`1440px`) overflow | `false` (`scrollWidth: 1425`, `clientWidth: 1425`) |
| Laptop (`1024px`) overflow | `false` (`scrollWidth: 1009`, `clientWidth: 1009`) |
| Tablet (`768px`) overflow | `false` (`scrollWidth: 768`, `clientWidth: 768`) |
| Mobile (`390px`) overflow | `false` (`scrollWidth: 390`, `clientWidth: 390`) |

---

## Screenshot Index

All screenshots are genuine captures of the running React application, Chrome DevTools Console, and PowerShell build terminal:

| # | File | Description |
| --- | --- | --- |
| 1 | [01-react-dashboard-desktop.png](screenshots/01-react-dashboard-desktop.png) | Full desktop (`1440px`) Student Management System dashboard showing all components. |
| 2 | [02-welcome-component.png](screenshots/02-welcome-component.png) | `Welcome` component with sample student snapshot and dynamic summary cards (`5`, `3`, `86.4`). |
| 3 | [03-student-list.png](screenshots/03-student-list.png) | `StudentList` component rendering five reusable `StudentCard` items. |
| 4 | [04-student-card.png](screenshots/04-student-card.png) | Close-up of a single reusable `StudentCard` (`#101 Arjun Kumar`) with marks progress bar. |
| 5 | [05-student-details.png](screenshots/05-student-details.png) | `StudentDetails` component displaying the predefined student profile (`#101`). |
| 6 | [06-responsive-tablet.png](screenshots/06-responsive-tablet.png) | Responsive tablet layout (`768px`) with no horizontal overflow. |
| 7 | [07-responsive-mobile.png](screenshots/07-responsive-mobile.png) | Responsive mobile layout (`390px`) with single-column stacked cards and no overflow. |
| 8 | [08-browser-console.png](screenshots/08-browser-console.png) | Live Chrome window with DevTools Console open on `http://localhost:5174/` showing no errors or warnings. |
| 9 | [09-production-build.png](screenshots/09-production-build.png) | PowerShell terminal output showing Node/npm versions, clean `npm run lint`, and successful `npm run build`. |

---

## Concepts Learned

- Scaffolding and configuring a modern React + Vite JavaScript project with ESLint flat config.
- Understanding how `index.html`, `src/main.jsx`, and `src/App.jsx` connect to mount a React application.
- Writing semantic JSX with embedded JavaScript expressions, variables, and dynamic CSS classes/styles.
- Structuring a clean multi-component hierarchy using functional components and ES module imports/exports.
- Rendering arrays cleanly using `map()` with stable React `key` attributes.
- Passing basic props to create a reusable `StudentCard` component.
- Deriving dashboard summary metrics dynamically from data without introducing state.
- Styling responsive dashboards using plain CSS3 custom properties, Grid, Flexbox, and media queries.

---

## Remaining Limitations

- Uses static fictional data in `src/data/students.js` (no backend API or MySQL database connection — API integration is scheduled for Day 22).
- `StudentDetails` always displays the predefined first student (`#101 Arjun Kumar`); interactive selection, state (`useState`), and detailed props exercises are scheduled for Day 16.
- Port `5173` was occupied by the separate `Capstone-Project` Vite dev server during this session, so the live Day-15 verification server ran on `http://localhost:5174/` while keeping `5173` as the configured default in `vite.config.js`.
- `npm install` printed a deprecation notice for `eslint@9.39.5` (no vulnerabilities, exit code `0`). Upgrading to ESLint 10 can be done later when updating template tooling.
