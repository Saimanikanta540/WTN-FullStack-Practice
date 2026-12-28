# Day-18 — Composable Components and Form Handling

Extending the Day-17 **Student Management System** with reusable, composable React form primitives, side-by-side **Controlled** and **Uncontrolled** registration forms, shared plain-JavaScript validation with duplicate detection, accessible field-level errors, and a shared registered students dashboard.

---

## Day-18 Title and Objective

**Title:** Composable Components and Form Handling  
**Objective:** Build reusable React form components (`FormField`, `TextInput`, `SelectField`, `RadioGroup`, `FormError`, `FormActions`, `StudentRegistrationForm`), implement both Controlled (`useState`) and Uncontrolled (`useRef` + `FormData`) registration forms with identical plain-JavaScript validation rules, and display submitted student details in a shared state-backed registration list.

---

## All Five Wipro Exercises

1. **Exercise 1 — Reusable Student Registration Form (`StudentRegistrationForm.jsx`):** Mandatory fields for Student Name, Roll Number, Email, Department (`CSE`, `ECE`, `IT`, `EEE`, `Mechanical`, `Civil`), and Gender (`Male`, `Female`, `Other`, `Prefer not to say`), with required indicators, accessible errors, submit/reset buttons, and `event.preventDefault()`.
2. **Exercise 2 — Controlled Components (`ControlledRegistrationForm.jsx`):** Manages all 5 fields with `useState(initialFormData)` and a shared `handleChange` handler, controlled `value` and `checked` props, live JSON state preview, immediate error updates on correction, and reset to initial state.
3. **Exercise 3 — Uncontrolled Components (`UncontrolledRegistrationForm.jsx`):** Uses `defaultValue`, `defaultChecked`, `formRef = useRef(null)`, and `new FormData(formRef.current)` on submit without storing every keystroke in React state; resets via `formRef.current.reset()` and displays retrieved FormData JSON after valid submission.
4. **Exercise 4 — Form Validation (`src/utils/studentValidation.js`):** Shared plain-JavaScript validation enforcing trimmed required names (spaces/hyphens/apostrophes allowed), string roll numbers (6–12 numeric digits, leading zeros preserved, unique), email format check + case-insensitive duplicate rejection, department/gender allowlists, `aria-invalid` + `aria-describedby`, and focusing the first invalid field.
5. **Exercise 5 — Display Submitted Student Details (`SubmittedStudentDetails.jsx` & `RegisteredStudents.jsx`):** Shared `registeredStudents` state lifted to `App.jsx` so both forms register into the same list, persist across mode switches and form resets, show separate summary counts (`Original Sample`, `Newly Registered`, `Total`), and display `Not Assigned` marks without fabricating scores.

> **Backend & Postman Note:** Frontend-only exercise. No Spring Boot microservices, MySQL, Kafka, Eureka, API Gateway, Axios, `fetch`, Formik, React Hook Form, Yup, Zod, Redux, Context API, React Router, or Postman collections are used. Backend integration begins on Day 22.

---

## Technologies Used

- **React** (`19.3.1`) and **React DOM** (`19.3.1`)
- **JavaScript (ES6+)** and **JSX**
- **Vite** (`8.4.6`) with `@vitejs/plugin-react` (`6.4.0`)
- **Plain CSS3** (custom properties, Flexbox, CSS Grid, responsive media queries)
- **HTML5** (semantic `<form>`, `<fieldset>`, `<legend>`, `<label>`, ARIA error associations)
- **ESLint** (`9.39.5`)
- **Node.js** (`v24.14.0`) and **npm** (`11.5.2`)

---

## Installation & Execution Instructions

```powershell
cd Day-18-React-Forms
npm ci          # Install exact locked dependencies (or npm install if lockfile absent)
npm run lint    # Run ESLint checks
npm run build   # Build production bundle into dist/
npm run dev     # Start dev server (default port 5173; falls back to 5174 if occupied)
```

> During live verification, port `5173` was occupied by the separate `Day-17-React-Events-Refs-Lifecycle` dev server (`PID 15676`), so Vite automatically served Day-18 at **`http://localhost:5174/`**. `vite.config.js` keeps `5173` as the configured default.

---

## Composable & Reusable Form Components

All reusable form building blocks live in `src/components/forms/`:

| Component | Purpose |
| --- | --- |
| `FormError.jsx` | Renders accessible `<p role="alert" className="field-error">` when a message is present. |
| `FormField.jsx` | Wrapper demonstrating the **`children` prop**: renders `<label>`, required `*`, `{children}`, optional hint, and `<FormError />`. |
| `TextInput.jsx` | Reusable text/email input supporting both controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) modes, `inputRef`, `aria-invalid`, and `aria-describedby`. |
| `SelectField.jsx` | Reusable `<select>` dropdown configured via `options`, `placeholder`, `value`/`defaultValue`, and accessibility attributes. |
| `RadioGroup.jsx` | Accessible `<fieldset>` + `<legend>` radio group supporting `checked` (controlled) and `defaultChecked` (uncontrolled), plus `firstOptionRef` for focusing the first option on validation failure. |
| `FormActions.jsx` | Reusable submit (`Register Student`) and reset (`Reset Form`) button row. |
| `StudentRegistrationForm.jsx` | Shared registration form layout composing all primitives above for both modes without duplicating JSX. |

### `FormField.jsx` (`children` composition example)

```jsx
function FormField({ id, label, required = false, error, hint, children }) {
  const errorId = `${id}-error`
  return (
    <div className={`field-group ${error ? 'field-group--invalid' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="required-mark" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      <FormError id={errorId} message={error} />
    </div>
  )
}
```

---

## Controlled vs. Uncontrolled Components

### Controlled Components (`ControlledRegistrationForm.jsx`)

React state (`useState(initialFormData)`) is the **single source of truth**. Every input receives `value` (or `checked` for radios) from state and reports updates via `onChange`:

```jsx
const handleChange = (event) => {
  const { name, value } = event.target
  const nextFormData = { ...formData, [name]: value }
  setFormData(nextFormData)
  // Updates only active field error when correcting invalid entries
}
```

- **Why controlled components shine:** Instant live previews (like our JSON state panel), character counters, real-time validation, conditional disabling, and effortless formatting/resetting.

### Uncontrolled Components (`UncontrolledRegistrationForm.jsx`)

The **browser DOM** owns the input values (`defaultValue`, `defaultChecked`). Values are retrieved only on submission using `new FormData(formRef.current)`:

```jsx
function readFormDataValues(formElement) {
  const data = new FormData(formElement)
  return {
    studentName: String(data.get('studentName') ?? ''),
    rollNumber: String(data.get('rollNumber') ?? ''),
    email: String(data.get('email') ?? ''),
    department: String(data.get('department') ?? ''),
    gender: String(data.get('gender') ?? ''),
  }
}
```

- **Why uncontrolled components can be useful:** Minimal boilerplate and zero per-keystroke React re-renders for simple submit-once forms or DOM integrations.

### Comparison Table

| Aspect | Controlled Form | Uncontrolled Form |
| --- | --- | --- |
| Source of truth | React `useState` | Browser DOM |
| Input props | `value` / `checked` + `onChange` | `defaultValue` / `defaultChecked` |
| Re-renders on typing | Yes | No (only on submit/reset/error update) |
| Value retrieval | Read from `formData` state | `new FormData(formRef.current)` |
| Reset mechanism | `setFormData(initialFormData)` | `formRef.current?.reset()` |
| Best suited for | Live previews, dynamic validation, multi-step forms | Simple forms, file inputs, submit-only flows |

### Form Submission & `preventDefault()`

Calling `event.preventDefault()` inside `handleSubmit` prevents the browser's default HTTP navigation/page reload so React can validate inputs, display accessible errors, focus the first invalid field, and update in-memory registration state cleanly.

---

## Validation Rules (`src/utils/studentValidation.js`)

| Field | Validation Rules |
| --- | --- |
| Student Name | Required; trimmed; rejects empty/whitespace-only; allows Unicode letters, spaces, hyphens (`-`), and apostrophes (`'`). |
| Roll Number | Required; stored as a **string** to preserve leading zeros (e.g. `"00123456"`); **demonstration rule:** 6–12 numeric digits (`/^\d{6,12}$/`); rejects duplicates across both forms. *(Institutions can adjust this pattern per policy.)* |
| Email | Required; trimmed; reasonable format check (`/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`); **format check only** (does not verify mailbox existence); case-insensitive duplicate check across sample records and registrations. |
| Department | Required; must match one of `CSE`, `ECE`, `IT`, `EEE`, `Mechanical`, `Civil`. |
| Gender | Required; must match one of `Male`, `Female`, `Other`, `Prefer not to say`. |

### Accessibility & UX

- Invalid fields set `aria-invalid="true"` and `aria-describedby="<field>-error"`.
- Error messages appear beneath their respective fields with `role="alert"` and a left accent border (never relying solely on red input borders).
- Radio groups use semantic `<fieldset>` and `<legend>`.
- Submitting an invalid form focuses the first invalid field via React `useRef` and preserves all entered values.
- Correcting a field clears/updates its error immediately; resetting clears all errors without deleting registered students.

---

## Data Model & Difference from Backend Student Model

**Day-18 In-Memory Registration Record:**

```js
{
  id: 'reg-...',
  studentName: "Meera O'Nair",
  rollNumber: '00123456', // string — leading zeros preserved
  email: 'meera.nair@example.com',
  department: 'CSE',
  gender: 'Female',
  formType: 'Controlled Form', // or 'Uncontrolled Form'
  registeredAt: '12/28/2026, 12:53:34 PM',
}
```

**Comparison with Day-14 Backend Student Model:**
The original 5 sample records in `src/data/students.js` use `{ studentId, studentName, department, email, marks }`. Day-18 registrations add `rollNumber`, `gender`, `formType`, and `registeredAt`, and deliberately **do not fabricate `marks`** (displayed as `Not Assigned`). New registrations remain separate from `students.js` so Day-14's schema and original sample averages (`86.4`) stay untouched.

**In-Memory Limitation:** All new registrations live inside React `useState` in `App.jsx`. **Refreshing the browser clears newly registered records** (persistence via REST API begins on Day 22).

---

## Component Hierarchy Diagram

```mermaid
flowchart TD
    App["App (formMode, registeredStudents, latestRegistration, search state, refs)"]
    Header["Header"]
    Welcome["Welcome (quick actions)"]
    Reg["Registration Dashboard Section"]
    Summary["Registration Summary (Original / Registered / Total)"]
    Tabs["Mode Switcher (Controlled / Uncontrolled)"]
    CF["ControlledRegistrationForm (useState + live JSON)"]
    UF["UncontrolledRegistrationForm (useRef + FormData JSON)"]
    SRF["StudentRegistrationForm (shared layout)"]
    Fields["FormField / TextInput / SelectField / RadioGroup / FormError / FormActions"]
    Latest["SubmittedStudentDetails"]
    RegList["RegisteredStudents"]
    Prev["Preserved Day-17 Sections (DashboardSummary, Events, Refs, Lifecycle, Counter, Calc, Search, Directory, Details)"]
    Footer["Footer"]

    App --> Header
    App --> Welcome
    App --> Reg
    Reg --> Summary
    Reg --> Tabs
    Reg --> CF
    Reg --> UF
    CF --> SRF
    UF --> SRF
    SRF --> Fields
    Reg --> Latest
    Reg --> RegList
    App --> Prev
    App --> Footer
```

## Form Submission Workflow Diagram

```mermaid
flowchart LR
    Input["User Enters Values"] --> Submit["Submit (event.preventDefault)"]
    Submit --> Source{"Form Mode?"}
    Source -->|Controlled| ReadState["Read formData from useState"]
    Source -->|Uncontrolled| ReadDOM["Read new FormData(formRef.current)"]
    ReadState --> Validate["validateStudentRegistration()"]
    ReadDOM --> Validate
    Validate -->|Invalid| ShowErrors["Show Field Errors & Focus First Invalid"]
    Validate -->|Valid| Register["onRegisterStudent() -> Shared App State"]
    Register --> UpdateUI["Update Summary, Submitted Details, Registered List & Reset Form"]
```

---

## Validation & Integration Test Matrix (49 / 49 PASS)

Executed live in headless Chrome CDP against `http://localhost:5174/`:

| Area | Scenarios Verified | Result |
| --- | --- | --- |
| Controlled Form Validation (`C-V02` to `C-V18`) | All empty (5 errors + focus first), empty name, whitespace-only name, empty roll, alpha roll, `<6` digits, `>12` digits, empty email, invalid email, missing dept, missing gender, correction clears error, reset clears errors & inputs, cross-form duplicate roll (`C-V14`), cross-form uppercase duplicate email (`C-V15-16`) | **15 / 15 PASS** |
| Controlled Live State & Submit (`C-LIVE`, `C-V01`) | Live JSON mirrors state & preserves `"00123456"`; valid submit succeeds without reload (`sameOrigin=true`) | **2 / 2 PASS** |
| Uncontrolled Form Validation (`U-V02` to `U-V18`) | Full 13-rule validation suite + cross-form duplicate roll (`"00123456"`), duplicate email, uppercase duplicate email | **16 / 16 PASS** |
| Uncontrolled FormData Submit (`U-V01`) | `FormData` retrieves `"Vikram Patel-Desai"`, `"004567890"`, `"Mechanical"`, `"Male"` and displays matching JSON | **1 / 1 PASS** |
| Shared State Integration (`INT-*`) | Summary `5/1/6`, mode switch preserves count, both cards appear in shared list (`5/2/7`), form reset preserves registrations | **4 / 4 PASS** |
| Day-17 Regressions (`RG-*`) | Original 5 `StudentCard`s & search/filter/reset, Counter, MarksCalculator `PASS`, `onClick`, `useRef` focus, lifecycle timers stopped (`14→14`) | **6 / 6 PASS** |
| Responsive (`R-*`) | `1425/1425` (1440px), `1009/1009` (1024px), `753/753` (768px), `390/390` (390px) — zero horizontal overflow | **4 / 4 PASS** |
| Console (`B1`) | `0` errors, `0` warnings, `0` controlled/uncontrolled warnings, `0` exceptions | **1 / 1 PASS** |

**Total:** `49` test cases — **`49` passed, `0` failed**.

---

## Screenshot Index

All **20** screenshots are genuine captures of the running app, Chrome DevTools Console, and PowerShell build terminal:

| # | File | Description |
| --- | --- | --- |
| 1 | [01-dashboard-desktop.png](screenshots/01-dashboard-desktop.png) | Full desktop (`1440px`) Day-18 dashboard. |
| 2 | [02-controlled-registration-form.png](screenshots/02-controlled-registration-form.png) | Initial Controlled Form with empty live state JSON. |
| 3 | [03-controlled-live-state.png](screenshots/03-controlled-live-state.png) | Controlled Form filled with live JSON preserving leading zeros (`00123456`). |
| 4 | [04-controlled-registration-success.png](screenshots/04-controlled-registration-success.png) | Controlled Form registration success banner and reset state. |
| 5 | [05-uncontrolled-registration-form.png](screenshots/05-uncontrolled-registration-form.png) | Uncontrolled Form tab showing DOM-backed inputs and empty FormData panel. |
| 6 | [06-uncontrolled-submitted-values.png](screenshots/06-uncontrolled-submitted-values.png) | Retrieved `FormData` JSON panel after Uncontrolled submission. |
| 7 | [07-uncontrolled-registration-success.png](screenshots/07-uncontrolled-registration-success.png) | Uncontrolled Form registration success with DOM form reset and JSON visible. |
| 8 | [08-required-field-validation.png](screenshots/08-required-field-validation.png) | All 5 required-field validation errors displayed simultaneously. |
| 9 | [09-invalid-email-validation.png](screenshots/09-invalid-email-validation.png) | Invalid email format validation (`invalid-email@`). |
| 10 | [10-invalid-roll-number-validation.png](screenshots/10-invalid-roll-number-validation.png) | Invalid roll number format validation (`21AB1234`). |
| 11 | [11-duplicate-roll-number-validation.png](screenshots/11-duplicate-roll-number-validation.png) | Cross-form duplicate roll number rejected on Uncontrolled form. |
| 12 | [12-duplicate-email-validation.png](screenshots/12-duplicate-email-validation.png) | Case-insensitive duplicate email rejected (`MEERA.NAIR@EXAMPLE.COM`). |
| 13 | [13-form-reset.png](screenshots/13-form-reset.png) | Clean form state after Reset following validation failure. |
| 14 | [14-submitted-student-details.png](screenshots/14-submitted-student-details.png) | `SubmittedStudentDetails` card showing latest registered student & timestamp. |
| 15 | [15-registered-students-list.png](screenshots/15-registered-students-list.png) | Shared `RegisteredStudents` list displaying both Controlled & Uncontrolled records. |
| 16 | [16-registration-summary.png](screenshots/16-registration-summary.png) | Registration summary cards (`5` Original, `2` Newly Registered, `7` Total). |
| 17 | [17-responsive-tablet.png](screenshots/17-responsive-tablet.png) | Responsive tablet layout (`768px`, no overflow). |
| 18 | [18-responsive-mobile.png](screenshots/18-responsive-mobile.png) | Responsive mobile layout (`390px`, no overflow). |
| 19 | [19-browser-console.png](screenshots/19-browser-console.png) | Live Chrome DevTools Console on `http://localhost:5174/` (`No issues`). |
| 20 | [20-production-build.png](screenshots/20-production-build.png) | PowerShell terminal showing Node/npm versions, clean `npm run lint`, and `npm run build`. |

---

## Concepts Learned

- Building composable React form primitives using props and the `children` pattern.
- Implementing genuine Controlled (`useState`) and Uncontrolled (`useRef` + `FormData`) forms side by side.
- Writing reusable plain-JavaScript validation with duplicate detection and leading-zero preservation.
- Delivering accessible form UX (`fieldset`/`legend`, `aria-invalid`, `aria-describedby`, `role="alert"`, focus management).
- Sharing lifted registration state across sibling forms and display components without Redux or Context API.
- Testing cross-form validation, persistence across mode switches/resets, and regression checks in a real browser.

---

## Remaining Limitations

- Newly registered students are stored **in memory only** (`useState`); refreshing the page clears them (backend API persistence arrives on Day 22).
- Email validation checks format only and does not verify mailbox existence.
- Roll number format (`6–12` numeric digits) is a demonstration rule and can be customized.
- Port `5173` was occupied by the running Day-17 dev server, so Day-18 ran on `http://localhost:5174/` while keeping `5173` as the configured default.
- `npm ci` reports a deprecation warning for `eslint@9.39.5` (0 vulnerabilities, exit code `0`).
