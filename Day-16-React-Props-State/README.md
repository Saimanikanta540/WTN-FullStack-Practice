# Day-16 — React Props and State

An interactive **Student Management System** built on top of the Day-15 React foundation, implementing all four Wipro TalentNext hands-on exercises: individual destructured props, a `useState` counter, a controlled Marks Calculator with validation, and real-time student search with department filtering.

---

## Day-16 Objective

Extend the Day-15 static Student Management UI by mastering React props, local component state, functional state updates, controlled form inputs, derived values, conditional rendering, lifted state, and parent-to-child communication using plain CSS and JavaScript (ES6+/JSX).

---

## All Four Wipro Exercises

1. **Exercise 1 — `StudentCard` using props:** Refactored `StudentCard` to receive individual destructured props (`studentId`, `studentName`, `department`, `email`, `marks`) without mutating them, passed from `StudentList` using stable `student.studentId` keys. `DashboardSummary` and `StudentDetails` also receive their data through props.
2. **Exercise 2 — Counter application using `useState`:** Created `Counter.jsx` with `useState(0)`, functional state updates (`setCount((previousCount) => previousCount + 1)`), negative value support, reset to zero, and an inline explanation of `useState`.
3. **Exercise 3 — Marks calculator:** Created `MarksCalculator.jsx` with three controlled numeric inputs, strict validation (`0–100`, non-empty numeric values), named `PASSING_MARKS = 40` constant, derived Total/Average/Percentage/PASS-or-FAIL calculations, accessible green/red styling with visible text labels, and reset functionality.
4. **Exercise 4 — Student search using state:** Created `StudentSearch.jsx` with lifted state in `App.jsx` for real-time trimmed, case-insensitive, partial matching across student name, student ID, and department, combined with a data-driven department dropdown (`All Departments`, `CSE`, `ECE`, `IT`), match count badge, empty state, and `Clear Search` button.

> **Backend & Postman Note:** This is a frontend-only exercise using local fictional student data (`src/data/students.js`). No Spring Boot services, MySQL, Kafka, Eureka, API Gateway, Axios, `fetch`, or Postman collections are used. Backend integration begins on Day 22.

---

## React Concepts Explained

### React Props

Props (properties) are read-only inputs passed from a parent component to a child component via JSX attributes. Child components destructure and display props without modifying them, ensuring predictable one-way (parent-to-child) data flow.

```jsx
// Parent (StudentList.jsx)
<StudentCard
  key={student.studentId}
  studentId={student.studentId}
  studentName={student.studentName}
  department={student.department}
  email={student.email}
  marks={student.marks}
/>

// Child (StudentCard.jsx)
function StudentCard({ studentId, studentName, department, email, marks }) {
  // Read-only props rendered directly into JSX
}
```

### React State & `useState` Syntax

State is mutable data owned and managed by a component over time. React provides the `useState` hook to declare local state:

```jsx
const [count, setCount] = useState(0)
```

`useState` returns a pair: the current state value (`count`) and a setter function (`setCount`) used to schedule updates.

### Why State Changes Cause React Components to Render Again

Normal local JavaScript variables reset every time a component function executes and do not notify React when they change. When you call a state setter like `setCount(...)`, React records the new value and re-invokes the component function with that updated state. React then compares the new JSX output with the previous DOM and efficiently updates only the parts of the page that actually changed.

### Props vs. State

| Aspect | Props | State |
| --- | --- | --- |
| Ownership | Passed in from a parent component | Owned internally by the component |
| Mutability | Read-only (immutable inside child) | Updated via its `useState` setter function |
| Triggering re-renders | Re-renders child when parent passes new values | Re-renders the component (and its children) on setter call |
| Typical use | Configuring reusable components (`StudentCard`, `StudentDetails`) | Interactive values (`count`, calculator inputs, search query, selected department) |

### Functional State Updates

When the next state depends on the previous state, pass an updater function to the setter instead of reading the outer variable directly:

```jsx
setCount((previousCount) => previousCount + 1)
setCount((previousCount) => previousCount - 1)
```

This guarantees that repeated or batched clicks always calculate from the most up-to-date queued state value.

### Controlled Inputs

A controlled input binds its displayed value directly to React state (`value={...}`) and updates that state in `onChange`:

```jsx
<input
  id="subject-1"
  type="number"
  value={subject1}
  onChange={(event) => setSubject1(event.target.value)}
/>
```

React state becomes the single source of truth, making validation, formatting, live calculations, and resetting predictable.

### Why Derived Values Should Not Be Duplicated in State

In `MarksCalculator.jsx`, only the three raw input strings (`subject1`, `subject2`, `subject3`) live in state. `totalMarks`, `averageMarks`, `percentage`, `isPass`, and `validationErrors` are computed directly during render. Similarly, in `App.jsx`, `filteredStudents` and `departments` are derived from `students`, `searchQuery`, and `selectedDepartment`.

Avoiding duplicate derived state prevents out-of-sync bugs (for example, resetting inputs while forgetting to clear an old total), eliminates redundant re-renders, and keeps component logic easier to reason about.

### Parent-to-Child Data Flow & Lifting State

Because `StudentSearch` (controls) and `StudentList` (results) are sibling components, `searchQuery` and `selectedDepartment` are lifted to their nearest common parent, `App.jsx`. `App` passes the current values and updater callbacks down to `StudentSearch`, and passes the derived `filteredStudents` array down to `StudentList`.

### Conditional Rendering

Conditional JSX rendering ensures the UI shows only the state that makes sense:

- `MarksCalculator.jsx`: neutral prompt when all fields are empty, red validation alert when any field is invalid/missing, or computed results panel when all three inputs are valid.
- `StudentList.jsx`: five/N `StudentCard` items when matches exist, or an accessible empty state (`No matching students found`) with a reset button when zero students match.

---

## Component Hierarchy Diagram

```mermaid
flowchart TD
    App["App (lifted state: searchQuery, selectedDepartment)"]
    Header["Header"]
    Main["main"]
    Welcome["Welcome (prop: sampleStudent)"]
    Summary["DashboardSummary (prop: students)"]
    Counter["Counter (local state: count)"]
    Calc["MarksCalculator (local state: subject1, subject2, subject3)"]
    Search["StudentSearch (props: values + callbacks)"]
    List["StudentList (prop: filteredStudents)"]
    Card["StudentCard (props: studentId, studentName, department, email, marks)"]
    Details["StudentDetails (prop: student)"]
    Footer["Footer"]

    App --> Header
    App --> Main
    App --> Footer
    Main --> Welcome
    Main --> Summary
    Main --> Counter
    Main --> Calc
    Main --> Search
    Main --> List
    Main --> Details
    List --> Card
```

---

## Feature Implementation Details

### Counter Implementation (`src/components/Counter.jsx`)

- Initializes `const [count, setCount] = useState(0)`.
- `Increment` adds `1` via `setCount((previousCount) => previousCount + 1)`.
- `Decrement` subtracts `1` via `setCount((previousCount) => previousCount - 1)` (negative values permitted).
- `Reset` restores `0` via `setCount(0)`.
- Displays live status (`Positive value`, `Negative value`, or `Initial zero value`) using `aria-live="polite"`.

### Marks Calculator (`src/components/MarksCalculator.jsx`)

- **Named constant:** `const PASSING_MARKS = 40`.
- **Formulas:**
  - `Total = Subject 1 + Subject 2 + Subject 3`
  - `Average = Total / 3` (formatted to 2 decimal places)
  - `Percentage = (Total / 300) × 100` (formatted to 2 decimal places)
- **Passing criteria:** Student passes (`PASS`) only when every subject is `>= 40`; otherwise `FAIL`.
- **Input validation:**
  - Inputs stored as strings so empty strings are never coerced to `0`.
  - Rejects empty values, non-numeric values, negative numbers (`< 0`), and values above `100`.
  - Displays a `role="alert"` error list and suppresses Total/Average/Percentage/Result while any input is invalid.
- **Accessible status styling:** High-contrast dark green (`#14532D` on `#E8F5EF`) for `PASS` and dark red (`#991B1B` on `#FEF2F2`) for `FAIL`, always paired with visible text labels.

### Student Search & Department Filtering (`src/components/StudentSearch.jsx` & `src/App.jsx`)

- `departments` array generated dynamically from `students`: `['All Departments', 'CSE', 'ECE', 'IT']`.
- Filters without mutating the original `students` array using `filter()`.
- Trims whitespace and performs case-insensitive partial matching against `studentName`, `String(studentId)`, and `department`.
- Combines the search query with the selected department dropdown.
- Displays live count pill (`Showing N of 5 students`).
- `Clear Search` resets both `searchQuery` (`''`) and `selectedDepartment` (`'All Departments'`).

---

## Technologies Used

- **React** (`19.3.1`) and **React DOM** (`19.3.1`)
- **JavaScript (ES6+)** and **JSX**
- **Vite** (`8.4.6`) with `@vitejs/plugin-react` (`6.4.0`)
- **Plain CSS3** (custom properties, Flexbox, CSS Grid, responsive media queries)
- **HTML5** (semantic elements and accessible labels/ARIA attributes)
- **ESLint** (`9.39.5`)
- **Node.js** (`v24.14.0`) and **npm** (`11.5.2`)

---

## Setup & Execution Instructions

### 1. Install Dependencies

```powershell
cd Day-16-React-Props-State
npm ci
```

*(Use `npm install` if no valid `package-lock.json` is present.)*

### 2. Run ESLint

```powershell
npm run lint
```

### 3. Build for Production

```powershell
npm run build
```

### 4. Start the Development Server

```powershell
npm run dev
```

Port `5173` was free and the application runs at **`http://localhost:5173/`**.

---

## Test Case Matrix (Expected vs. Actual)

All **28** automated browser verification cases were executed against the live Vite dev server at `http://localhost:5173/` using headless Chrome DevTools Protocol:

| ID | Area | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| P1 | Props | 5 unique `StudentCard`s rendered with accurate props | 5 cards, 5 unique IDs (`101–105`) | PASS |
| P2 | Props | `DashboardSummary` shows `5` / `3` / `86.4` | `Total Students: 5`, `Total Departments: 3`, `Average Marks: 86.4` | PASS |
| P3 | Props | `StudentDetails` receives Record `#101` via props | `Record #101` (`Arjun Kumar`) | PASS |
| C1 | Counter | Initial value is `0` | `0` | PASS |
| C2 | Counter | 3× Increment produces `3` | `3` | PASS |
| C3 | Counter | 5× Decrement from `3` produces `-2` | `-2` | PASS |
| C4 | Counter | Reset restores `0` | `0` | PASS |
| M1 | MarksCalculator | `85, 92, 78` → `255 / 300`, `85.00 / 100`, `85.00%`, `PASS` | `255 / 300`, `85.00 / 100`, `85.00%`, `PASS` | PASS |
| M2 | MarksCalculator | `90, 35, 80` → `205 / 300`, `68.33 / 100`, `68.33%`, `FAIL` | `205 / 300`, `68.33 / 100`, `68.33%`, `FAIL` | PASS |
| M3 | MarksCalculator | `40, 40, 40` → `120 / 300`, `40.00 / 100`, `40.00%`, `PASS` | `120 / 300`, `40.00 / 100`, `40.00%`, `PASS` | PASS |
| M4 | MarksCalculator | `100, 100, 100` → `300 / 300`, `100.00 / 100`, `100.00%`, `PASS` | `300 / 300`, `100.00 / 100`, `100.00%`, `PASS` | PASS |
| M5 | MarksCalculator | `0, 0, 0` → `0 / 300`, `0.00 / 100`, `0.00%`, `FAIL` | `0 / 300`, `0.00 / 100`, `0.00%`, `FAIL` | PASS |
| M6 | MarksCalculator | `-5, 110, ""` → validation alert, no misleading results | `hasValidation=true`, `total=null`, `result=null` | PASS |
| M7 | MarksCalculator | Reset clears inputs and restores neutral prompt | `hasNeutral=true`, `validation=null`, `total=null` | PASS |
| S1 | StudentSearch | Initial shows all 5 students | `Showing 5 of 5 students` | PASS |
| S2 | StudentSearch | Exact name search `"Arjun Kumar"` returns `#101` | `101` | PASS |
| S3 | StudentSearch | Trimmed partial case-insensitive `"  pri  "` returns `#102` | `102` | PASS |
| S4 | StudentSearch | Student ID search `"104"` returns Ananya Reddy | `104` | PASS |
| S5 | StudentSearch | Department text search `"ece"` returns `#102` | `102` | PASS |
| S6 | StudentSearch | Department dropdown `"CSE"` returns `101, 103, 105` | `101,103,105` | PASS |
| S7 | StudentSearch | Combined `CSE` + `"rahul"` returns `#103` | `103` | PASS |
| S8 | StudentSearch | No match (`"xyz999"`) shows empty state & 0 students | `Showing 0 of 5 students` \| `No matching students found` | PASS |
| S9 | StudentSearch | Clear Search restores all 5 students | `Showing 5 of 5 students` | PASS |
| R1 | Responsive | Desktop (`1440px`) no horizontal overflow | `1440 / 1440` (`overflowX: false`) | PASS |
| R2 | Responsive | Laptop (`1024px`) no horizontal overflow | `1009 / 1009` (`overflowX: false`) | PASS |
| R3 | Responsive | Tablet (`768px`) no horizontal overflow | `753 / 753` (`overflowX: false`) | PASS |
| R4 | Responsive | Mobile (`390px`) no horizontal overflow | `390 / 390` (`overflowX: false`) | PASS |
| B1 | Console | 0 console errors/warnings, 0 uncaught exceptions | `errors/warnings=0`, `exceptions=0` | PASS |

*(Note: During initial responsive testing, a real mobile overflow issue (`472px / 390px`) was caught on the `<pre className="code-snippet">` block inside `.info-box` grid item in `Counter.jsx`. Adding `min-width: 0` on the grid items and `max-width: 100%` on `.code-snippet` resolved it cleanly to `390px / 390px`.)*

---

## Screenshot Index

All 17 screenshots are genuine captures of the running application, Chrome DevTools Console, and PowerShell build terminal:

| # | File | Description |
| --- | --- | --- |
| 1 | [01-dashboard-desktop.png](screenshots/01-dashboard-desktop.png) | Full desktop (`1440px`) dashboard with all sections composed. |
| 2 | [02-student-card-props.png](screenshots/02-student-card-props.png) | `StudentList` rendering 5 `StudentCard` components via individual props. |
| 3 | [03-counter-initial.png](screenshots/03-counter-initial.png) | Counter initial state (`0`). |
| 4 | [04-counter-increment.png](screenshots/04-counter-increment.png) | Counter after 3 Increment clicks (`3`). |
| 5 | [05-counter-decrement.png](screenshots/05-counter-decrement.png) | Counter after 5 Decrement clicks (`-2`, negative values permitted). |
| 6 | [06-counter-reset.png](screenshots/06-counter-reset.png) | Counter after Reset (`0`). |
| 7 | [07-marks-calculator-pass.png](screenshots/07-marks-calculator-pass.png) | Marks Calculator PASS case (`85, 92, 78` → `255 / 300`, `85.00%`, `PASS`). |
| 8 | [08-marks-calculator-fail.png](screenshots/08-marks-calculator-fail.png) | Marks Calculator FAIL case (`90, 35, 80` → `205 / 300`, `68.33%`, `FAIL`). |
| 9 | [09-marks-validation-error.png](screenshots/09-marks-validation-error.png) | Marks Calculator validation alert (`-5, 110, empty`). |
| 10 | [10-student-search.png](screenshots/10-student-search.png) | Real-time partial search (`pri` → `#102 Priya Sharma`). |
| 11 | [11-department-filter.png](screenshots/11-department-filter.png) | Department dropdown filter (`CSE` → 3 students). |
| 12 | [12-no-search-results.png](screenshots/12-no-search-results.png) | Empty state when no students match (`xyz999`). |
| 13 | [13-search-reset.png](screenshots/13-search-reset.png) | All 5 students restored after clicking Clear Search. |
| 14 | [14-responsive-tablet.png](screenshots/14-responsive-tablet.png) | Responsive tablet layout (`768px`, no overflow). |
| 15 | [15-responsive-mobile.png](screenshots/15-responsive-mobile.png) | Responsive mobile layout (`390px`, no overflow). |
| 16 | [16-browser-console.png](screenshots/16-browser-console.png) | Live Chrome window with DevTools Console open on `http://localhost:5173/` (`No issues`). |
| 17 | [17-production-build.png](screenshots/17-production-build.png) | PowerShell terminal output showing Node/npm versions, clean `npm run lint`, and `npm run build`. |

---

## Concepts Learned

- Refactoring components to accept individual destructured, immutable props.
- Managing local interactive state with `useState` and functional updater callbacks.
- Building controlled form inputs with robust validation and accessible feedback banners.
- Deriving calculated values directly from state rather than duplicating them.
- Lifting shared state to the nearest common parent (`App.jsx`) and passing callback props down.
- Combining text search (`trim()`, `toLowerCase()`, `includes()`) with data-driven dropdown filtering.
- Using conditional rendering for neutral prompts, validation errors, results panels, and empty states.
- Debugging CSS Grid overflow on mobile viewports (`min-width: 0`).

---

## Remaining Limitations

- Uses static fictional student data in `src/data/students.js` (no backend API or MySQL persistence — REST API integration is scheduled for Day 22).
- `StudentDetails` renders the predefined first student (`#101 Arjun Kumar`) passed via props; interactive row selection can be added in future exercises.
- No global state management, routing, `useEffect`, or `useRef` yet (intentionally excluded per Day-16 scope).
- `npm ci` reports a deprecation warning for `eslint@9.39.5` (0 vulnerabilities, exit code `0`).
