# Day-17 — React Events, Refs and Lifecycle

Extending the Day-16 **Student Management System** with synthetic React event handling, `useRef` DOM and uncontrolled input access, a genuine class component implementing lifecycle methods, a side-by-side functional `useEffect` dashboard with verified timer cleanup, and preserved React StrictMode.

---

## Day-17 Objective

Demonstrate how React handles user events (`onClick`, `onChange`, `onSubmit`), persists mutable references without triggering re-renders (`useRef`), manages class component lifecycle phases (`constructor`, `render`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`), and synchronizes side effects and cleanups in functional components using `useEffect`.

---

## All Four Wipro Exercises

1. **Exercise 1 — React Event Handling (`src/components/EventHandling.jsx`):**
   - `onClick` button incrementing click count with live confirmation message and reset.
   - `onChange` controlled student name input with real-time value preview, character count, and clear button.
   - `onSubmit` student form (`Student Name`, `Student ID`, `Department`) using `event.preventDefault()`, field validation, submitted summary without page reload, and reset.
2. **Exercise 2 — `useRef` (`src/components/RefDemo.jsx`):**
   - **Demo A:** Programmatic focus using `focusInputRef.current?.focus()`.
   - **Demo B:** Uncontrolled text input read on demand via `uncontrolledInputRef.current?.value` with empty-input handling.
   - **Demo C:** Referenced content card supporting smooth scrolling (`scrollIntoView()`) and live dimension measurement (`getBoundingClientRect()`).
3. **Exercise 3 — Class Component Lifecycle Methods (`src/components/lifecycle/ClassLifecycleDemo.jsx`):**
   - Genuine `class ClassLifecycleDemo extends Component` implementing `constructor()`, `render()`, `componentDidMount()`, `componentDidUpdate()`, and `componentWillUnmount()` with an interval timer and previous/current prop & state logging.
4. **Exercise 4 — Functional Component Lifecycle (`src/components/lifecycle/FunctionalLifecycleDemo.jsx`):**
   - Functional component using `useEffect` for mount timer setup/cleanup and dependency-driven synchronization (`[value]`) with honest cleanup and StrictMode logging, side by side with the class demo inside `LifecycleDashboard.jsx`.

**Student Management Integration:** Added quick-action buttons in `Welcome.jsx` using React refs in `App.jsx` to smoothly scroll to `StudentList` and focus the `StudentSearch` input while preserving all Day-16 functionality.

> **Backend & Postman Note:** Frontend-only exercise using local fictional student data (`src/data/students.js`). No Spring Boot, MySQL, Kafka, Eureka, API Gateway, Axios, `fetch`, Redux, Router, Context API, or Postman collections are used. Backend integration begins on Day 22.

---

## Technologies Used

- **React** (`19.3.1`) and **React DOM** (`19.3.1`)
- **JavaScript (ES6+)** and **JSX**
- **Vite** (`8.4.6`) with `@vitejs/plugin-react` (`6.4.0`)
- **Plain CSS3** (custom properties, Flexbox, CSS Grid, responsive media queries)
- **HTML5** (semantic elements, accessible labels, ARIA live regions)
- **ESLint** (`9.39.5`)
- **Node.js** (`v24.14.0`) and **npm** (`11.5.2`)

---

## Installation & Execution Instructions

```powershell
cd Day-17-React-Events-Refs-Lifecycle
npm ci          # Install exact locked dependencies (or npm install if lockfile absent)
npm run lint    # Run ESLint checks
npm run build   # Build production bundle into dist/
npm run dev     # Start dev server at http://localhost:5173/
```

---

## React Event Handling

React wraps native browser events in **SyntheticEvents** so event handling behaves consistently across browsers. Handlers are attached declaratively in JSX (`onClick`, `onChange`, `onSubmit`) rather than calling `addEventListener`.

### `onClick` Example (`EventHandling.jsx`)

```jsx
const handleClickDemo = () => {
  setClickCount((previousCount) => {
    const nextCount = previousCount + 1
    setClickMessage(`onClick fired! Button has been clicked ${nextCount} time${nextCount === 1 ? '' : 's'}.`)
    return nextCount
  })
}
```

### `onChange` Example (`EventHandling.jsx`)

```jsx
const handleNameChange = (event) => {
  setStudentNameInput(event.target.value)
}
```

### `onSubmit` Example (`EventHandling.jsx`)

```jsx
const handleFormSubmit = (event) => {
  event.preventDefault()
  // Validate trimmed studentName, positive numeric studentId, and department
  // Block submission and show errors if invalid; otherwise display submitted summary
}
```

| Event | When It Fires | Typical Usage |
| --- | --- | --- |
| `onClick` | User clicks a button or interactive element | Counters, resets, toggles, modal triggers |
| `onChange` | Form control value changes | Live previews, controlled inputs, real-time search |
| `onSubmit` | Form is submitted (button click or Enter key) | Validation and form processing with `event.preventDefault()` |

---

## `useRef` Explained

`useRef(initialValue)` returns a persistent mutable object `{ current: initialValue }`. Unlike state, mutating `ref.current` **does not trigger a component re-render**.

```jsx
const focusInputRef = useRef(null)

const handleFocusInput = () => {
  focusInputRef.current?.focus()
}
```

### Controlled vs. Uncontrolled Inputs

| Feature | Controlled Input (`useState`) | Uncontrolled Input (`useRef`) |
| --- | --- | --- |
| Source of truth | React state (`value` + `onChange`) | The DOM element itself (`defaultValue`) |
| Re-renders on typing | Yes, on every change | No |
| Reading value | Always available in state | Read on demand via `ref.current.value` |
| Best suited for | Instant validation, live previews, search | Simple one-time reads, focusing, non-React DOM integration |

### `useRef` vs. `useState`

- Use **`useState`** when a change must update what is rendered on screen.
- Use **`useRef`** for DOM references (focus, scrolling, `getBoundingClientRect()`), mutable values that persist across renders (such as timer IDs or previous values), and uncontrolled inputs where per-keystroke re-renders are unnecessary.

---

## Component Lifecycle & `useEffect`

### Class Component Lifecycle Methods (`ClassLifecycleDemo.jsx`)

- **`constructor(props)`:** Initializes `this.state` and instance fields (`this.intervalId`, `this.constructedAt`, `this.renderCount`).
- **`render()`:** Purely returns JSX describing the UI from `this.props` and `this.state`.
- **`componentDidMount()`:** Runs after initial DOM insertion. Logs mount events and starts the 1-second interval timer.
- **`componentDidUpdate(prevProps, prevState)`:** Runs after updates. Compares previous and current `value` prop / `internalUpdates` state before logging (never calls `setState` unconditionally).
- **`componentWillUnmount()`:** Runs right before removal. Clears `this.intervalId` via `clearInterval()` and logs the unmount cleanup.

*(Parent `LifecycleDashboard` stores lifecycle logs so logs remain visible after the child unmounts. `constructor` and `componentDidMount` logs are emitted inside `componentDidMount` to avoid triggering parent `setState` during render.)*

### Functional Component Lifecycle (`FunctionalLifecycleDemo.jsx`)

```jsx
// Mount & unmount timer setup (stable memoized callbacks from LifecycleDashboard)
useEffect(() => {
  onLog('functional', 'useEffect [] (setup)', 'Mounted — starting 1-second interval timer.')
  onTimerStatus('functional', 'active')

  const intervalId = setInterval(() => {
    setElapsedSeconds((previousSeconds) => previousSeconds + 1)
    onTimerTick('functional')
  }, 1000)

  return () => {
    clearInterval(intervalId)
    onTimerStatus('functional', 'cleaned')
    onLog('functional', 'useEffect [] (cleanup)', 'Cleared interval timer before unmount or StrictMode check.')
  }
}, [onLog, onTimerTick, onTimerStatus])
```

*(Callbacks are stabilized with `useCallback(..., [])` in `LifecycleDashboard.jsx`, so including them in the dependency array satisfies ESLint `react-hooks/exhaustive-deps` cleanly while preserving mount/unmount behavior.)*

```jsx
// Dependency-driven effect: runs on initial mount AND whenever `value` changes
useEffect(() => {
  // Logs initial mount, StrictMode remount check, or previous -> current value change
  return () => {
    onLog('functional', 'useEffect [value] (cleanup)', `Cleanup ran for previous value="${value}".`)
  }
}, [value, onLog])
```

### Why Effect Cleanup Matters

Returning a cleanup function prevents:
- **Background timer leaks:** An uncleared `setInterval` keeps firing after a component unmounts, wasting CPU and memory.
- **Duplicate timers:** Remounting or StrictMode double-invocations can stack multiple simultaneous intervals if the previous interval is not cleared.
- **Memory leaks & stale callbacks:** Registered event listeners or subscriptions stay alive if never removed.

In this app, cleanup runs both **before an effect reruns** (when a dependency changes) and **when the component unmounts**. Live verification proved both class and functional timers stopped ticking completely during a 2.5-second wait after unmount (`7 → 7`), then resumed at ~1 tick/sec without duplicates after remount (`classΔ=2, funcΔ=2` in 2.2s).

### React StrictMode Behavior

`src/main.jsx` preserves `<StrictMode>`. In **development mode only**, React intentionally performs an extra mount → cleanup → remount cycle on initial mount to catch effects that forget cleanup or break when remounted. Production builds execute each mount setup once.

### Lifecycle Comparison Table

| Phase / Purpose | Class Component (`ClassLifecycleDemo`) | Functional Component (`FunctionalLifecycleDemo`) |
| --- | --- | --- |
| Initial setup | `componentDidMount()` | `useEffect(..., [])` (with stable callback deps) |
| Sync with prop/state change | `componentDidUpdate(prevProps, prevState)` | `useEffect(..., [value])` (also runs on initial mount) |
| Before rerun / unmount cleanup | `componentWillUnmount()` | Cleanup function returned from `useEffect` |
| Persistent non-UI value | Instance field (`this.intervalId`) | `useRef()` or closure variable inside `useEffect` |
| Conceptual model | Separate lifecycle time-phases | Synchronizing UI with external systems (not an exact 1:1 replacement) |

---

## Component Hierarchy Diagram

```mermaid
flowchart TD
    App["App (search state + refs)"]
    Header["Header"]
    Main["main"]
    Welcome["Welcome (ref quick actions)"]
    Summary["DashboardSummary"]
    Events["EventHandling (onClick, onChange, onSubmit)"]
    Refs["RefDemo (focus, uncontrolled, DOM rect)"]
    Lifecycle["LifecycleDashboard (logs + controls)"]
    ClassDemo["ClassLifecycleDemo (class Component)"]
    FuncDemo["FunctionalLifecycleDemo (useEffect)"]
    Counter["Counter (Day-16)"]
    Calc["MarksCalculator (Day-16)"]
    Search["StudentSearch (searchInputRef)"]
    List["StudentList (sectionRef)"]
    Card["StudentCard (xN)"]
    Details["StudentDetails (Day-16)"]
    Footer["Footer"]

    App --> Header
    App --> Main
    App --> Footer
    Main --> Welcome
    Main --> Summary
    Main --> Events
    Main --> Refs
    Main --> Lifecycle
    Lifecycle --> ClassDemo
    Lifecycle --> FuncDemo
    Main --> Counter
    Main --> Calc
    Main --> Search
    Main --> List
    List --> Card
    Main --> Details
```

## Lifecycle Flow Diagram

```mermaid
flowchart LR
    Mount["Mount / Initial Render"] --> Setup["componentDidMount / useEffect setup (start setInterval)"]
    Setup --> Active["Active Timer (1 tick/sec)"]
    Active --> Update["Prop or State Change"]
    Update --> CleanupBeforeRerun["useEffect cleanup (for changed dep) / componentDidUpdate"]
    CleanupBeforeRerun --> Active
    Active --> Unmount["Unmount Triggered"]
    Unmount --> Cleanup["clearInterval() in componentWillUnmount / useEffect cleanup"]
    Cleanup --> Stopped["Background Timer Stopped (0 new ticks)"]
```

---

## Test Case Matrix (Expected vs. Actual)

All **28** live browser verification cases ran against `http://localhost:5173/` using headless Chrome DevTools Protocol:

| ID | Area | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| E1 | EventHandling | 3× `onClick` updates count to `3` with message | `3` \| `onClick fired! Button has been clicked 3 times.` | PASS |
| E2 | EventHandling | Reset Clicks restores `0` | `0` | PASS |
| E3 | EventHandling | `onChange` shows `"Priya Sharma"` and `12 chars` | `Priya Sharma` \| `12 chars` | PASS |
| E4 | EventHandling | Invalid form submit blocked with validation errors | Errors displayed | PASS |
| E5 | EventHandling | Valid submit succeeds without page reload | `true` \| `sameTimeOrigin=true` | PASS |
| E6 | EventHandling | Form reset clears fields and success banner | `true` | PASS |
| RF1 | `useRef` | Focus Input focuses `#ref-focus-input` | `focused=true` | PASS |
| RF2 | `useRef` | Empty uncontrolled input handled cleanly | `Input is empty — nothing entered.` | PASS |
| RF3 | `useRef` | Uncontrolled input returns `"React Ref Value"` | `React Ref Value` | PASS |
| RF4 | `useRef` | `getBoundingClientRect()` returns valid dimensions | `1137px x 114px` | PASS |
| LC1 | ClassLifecycle | `componentDidMount()` invoked & logged | Logged | PASS |
| LF1 | FunctionalLifecycle | `useEffect []` & `[value]` setup logged | Both logged | PASS |
| LC2 | ClassLifecycle | `componentDidUpdate()` logs prev → current prop & state | `1 → 2` logged | PASS |
| LF2 | FunctionalLifecycle | `useEffect [value]` cleanup + rerun logged | Cleanup + rerun logged | PASS |
| LC3 | ClassLifecycle | `componentWillUnmount()` invoked & logged | Logged | PASS |
| LF3 | FunctionalLifecycle | `useEffect []` cleanup logged on unmount | Logged | PASS |
| T1 | TimerCleanup | Class timer ticks freeze after unmount (2.5s wait) | `7 → 7` | PASS |
| T2 | TimerCleanup | Functional timer ticks freeze after unmount (2.5s wait) | `7 → 7` | PASS |
| T3 | TimerCleanup | Remount resumes timers cleanly (~2 ticks in 2.2s, no duplicates) | `classΔ=2, funcΔ=2` | PASS |
| INT1 | Integration | Quick button focuses `#student-search-input` via ref | `focused=true` | PASS |
| RG1 | Regression-Day16 | Counter Increment/Decrement works (`0 → 2 → 1`) | `1` | PASS |
| RG2 | Regression-Day16 | MarksCalculator PASS and FAIL work | `PASS/FAIL` | PASS |
| RG3 | Regression-Day16 | StudentCard props, search, dept filter, empty, reset | `init=5,cse=3,empty=true,restored=5` | PASS |
| R1 | Responsive | Desktop (`1440px`) no horizontal overflow | `1425 / 1425` | PASS |
| R2 | Responsive | Laptop (`1024px`) no horizontal overflow | `1009 / 1009` | PASS |
| R3 | Responsive | Tablet (`768px`) no horizontal overflow | `753 / 753` | PASS |
| R4 | Responsive | Mobile (`390px`) no horizontal overflow | `390 / 390` | PASS |
| B1 | Console | `0` console errors/warnings, `0` exceptions | `errors/warnings=0, exceptions=0` | PASS |

---

## Screenshot Index

All **21** screenshots are genuine captures of the running application, Chrome DevTools Console, and PowerShell build terminal:

| # | File | Description |
| --- | --- | --- |
| 1 | [01-dashboard-desktop.png](screenshots/01-dashboard-desktop.png) | Full desktop (`1440px`) Day-17 dashboard. |
| 2 | [02-onclick-event.png](screenshots/02-onclick-event.png) | `onClick` demo after 3 clicks with live confirmation message. |
| 3 | [03-onchange-event.png](screenshots/03-onchange-event.png) | `onChange` live preview (`Priya Sharma`, `12 chars`). |
| 4 | [04-onsubmit-success.png](screenshots/04-onsubmit-success.png) | `onSubmit` valid submission (`Meera Nair`, `106`, `CSE`) without reload. |
| 5 | [05-form-validation.png](screenshots/05-form-validation.png) | `onSubmit` validation blocking invalid/empty fields. |
| 6 | [06-useref-input-focus.png](screenshots/06-useref-input-focus.png) | `useRef` Demo A programmatic focus confirmation. |
| 7 | [07-useref-read-value.png](screenshots/07-useref-read-value.png) | `useRef` Demo B uncontrolled input read (`React Ref Value`). |
| 8 | [08-useref-dom-access.png](screenshots/08-useref-dom-access.png) | `useRef` Demo C scroll & live `getBoundingClientRect()` (`1137px × 114px`). |
| 9 | [09-class-component-mounted.png](screenshots/09-class-component-mounted.png) | `ClassLifecycleDemo` mounted with active timer and logs. |
| 10 | [10-class-component-updated.png](screenshots/10-class-component-updated.png) | `ClassLifecycleDemo` after prop & local state updates (`1 → 2`, `0 → 1`). |
| 11 | [11-class-component-unmounted.png](screenshots/11-class-component-unmounted.png) | `ClassLifecycleDemo` unmounted with `componentWillUnmount()` cleanup logged. |
| 12 | [12-useeffect-mounted.png](screenshots/12-useeffect-mounted.png) | `FunctionalLifecycleDemo` mounted with `useEffect` setup & StrictMode logs. |
| 13 | [13-useeffect-dependency-update.png](screenshots/13-useeffect-dependency-update.png) | `FunctionalLifecycleDemo` after dependency update (`1 → 2` + prior cleanup). |
| 14 | [14-useeffect-cleanup.png](screenshots/14-useeffect-cleanup.png) | `FunctionalLifecycleDemo` unmounted with interval cleanup logged. |
| 15 | [15-lifecycle-comparison.png](screenshots/15-lifecycle-comparison.png) | Side-by-side Class vs. Functional lifecycle comparison dashboard. |
| 16 | [16-timer-cleanup.png](screenshots/16-timer-cleanup.png) | Verified timer cleanup state with ticks frozen after unmount. |
| 17 | [17-student-search-focus.png](screenshots/17-student-search-focus.png) | Student search input focused via the `Welcome` ref quick action. |
| 18 | [18-responsive-tablet.png](screenshots/18-responsive-tablet.png) | Responsive tablet layout (`768px`, no overflow). |
| 19 | [19-responsive-mobile.png](screenshots/19-responsive-mobile.png) | Responsive mobile layout (`390px`, no overflow). |
| 20 | [20-browser-console.png](screenshots/20-browser-console.png) | Live Chrome DevTools Console (`No issues`, 0 errors/warnings). |
| 21 | [21-production-build.png](screenshots/21-production-build.png) | PowerShell terminal output showing versions, `npm run lint`, and `npm run build`. |

---

## Concepts Learned

- Handling React synthetic events (`onClick`, `onChange`, `onSubmit`) cleanly with `useState`.
- Preventing browser form reloads via `event.preventDefault()` and validating required inputs.
- Using `useRef` for programmatic focus, scrolling, DOM measurement, and uncontrolled input reads without re-renders.
- Implementing genuine class lifecycle methods (`constructor`, `render`, `componentDidMount`, `componentDidUpdate`, `componentWillUnmount`).
- Synchronizing functional components with `useEffect`, accurate dependency arrays, memoized callbacks (`useCallback`), and cleanup functions.
- Verifying actual `clearInterval` cleanup behavior under React 19 `StrictMode`.

---

## Remaining Limitations

- Uses local fictional student data (`src/data/students.js`) with no backend API or database calls (API integration begins on Day 22).
- `EventHandling.jsx`'s demonstration form displays submitted values inline without appending to the main student directory (detailed forms and CRUD arrive in subsequent exercises).
- `npm ci` reports a deprecation warning for `eslint@9.39.5` (0 vulnerabilities, exit code `0`).
