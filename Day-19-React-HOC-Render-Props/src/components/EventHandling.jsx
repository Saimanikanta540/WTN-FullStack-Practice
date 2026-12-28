import { useState } from 'react'

const EMPTY_FORM = {
  studentName: '',
  studentId: '',
  department: '',
}

function EventHandling() {
  // onClick state
  const [clickCount, setClickCount] = useState(0)
  const [clickMessage, setClickMessage] = useState('Click the button to trigger an onClick event.')

  // onChange state
  const [studentNameInput, setStudentNameInput] = useState('')

  // onSubmit state
  const [formValues, setFormValues] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState([])
  const [submittedStudent, setSubmittedStudent] = useState(null)

  const handleClickDemo = () => {
    setClickCount((previousCount) => {
      const nextCount = previousCount + 1
      setClickMessage(`onClick fired! Button has been clicked ${nextCount} time${nextCount === 1 ? '' : 's'}.`)
      return nextCount
    })
  }

  const handleClickReset = () => {
    setClickCount(0)
    setClickMessage('Click count reset to 0.')
  }

  const handleNameChange = (event) => {
    setStudentNameInput(event.target.value)
  }

  const handleClearName = () => {
    setStudentNameInput('')
  }

  const handleFormFieldChange = (event) => {
    const { name, value } = event.target
    setFormValues((previous) => ({ ...previous, [name]: value }))
  }

  const handleFormSubmit = (event) => {
    event.preventDefault()

    const errors = []
    const trimmedName = formValues.studentName.trim()
    const trimmedId = formValues.studentId.trim()
    const trimmedDept = formValues.department.trim()

    if (trimmedName === '') {
      errors.push('Student name is required.')
    }
    if (trimmedId === '') {
      errors.push('Student ID is required.')
    } else if (!/^\d+$/.test(trimmedId) || Number(trimmedId) <= 0) {
      errors.push('Student ID must be a positive whole number.')
    }
    if (trimmedDept === '') {
      errors.push('Department is required.')
    }

    if (errors.length > 0) {
      setFormErrors(errors)
      setSubmittedStudent(null)
      return
    }

    setFormErrors([])
    setSubmittedStudent({
      studentName: trimmedName,
      studentId: Number(trimmedId),
      department: trimmedDept,
    })
  }

  const handleFormReset = () => {
    setFormValues(EMPTY_FORM)
    setFormErrors([])
    setSubmittedStudent(null)
  }

  return (
    <section id="events" className="interactive-section" aria-labelledby="events-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 1 — Synthetic Events</p>
          <h2 id="events-heading" className="section-title">
            React Event Handling
          </h2>
          <p className="section-subtitle">
            Demonstrates <code>onClick</code>, <code>onChange</code>, and <code>onSubmit</code>{' '}
            using React event handlers and <code>useState</code> without native DOM listeners or
            page reloads.
          </p>
        </div>
        <span className="count-pill">3 Event Demos</span>
      </div>

      <div className="events-grid">
        {/* onClick Demo */}
        <article className="panel-card demo-card">
          <div className="demo-card-head">
            <span className="demo-tag">onClick</span>
            <h3 className="demo-card-title">Button Click Event</h3>
          </div>
          <p className="demo-card-desc">
            Updates the click counter with a functional <code>useState</code> update and displays a
            live confirmation message.
          </p>

          <div className="event-readout">
            <span className="readout-label">Click Count</span>
            <span className="readout-big-value" data-testid="onclick-count">
              {clickCount}
            </span>
          </div>

          <p className="event-message" data-testid="onclick-message" aria-live="polite">
            {clickMessage}
          </p>

          <div className="button-group button-group--start">
            <button type="button" className="btn btn-primary" onClick={handleClickDemo}>
              Click Me
            </button>
            <button type="button" className="btn btn-outline" onClick={handleClickReset}>
              Reset Clicks
            </button>
          </div>
        </article>

        {/* onChange Demo */}
        <article className="panel-card demo-card">
          <div className="demo-card-head">
            <span className="demo-tag">onChange</span>
            <h3 className="demo-card-title">Live Input Preview</h3>
          </div>
          <p className="demo-card-desc">
            Tracks every keystroke in React state to update the preview text and character count in
            real time.
          </p>

          <div className="field-group">
            <label htmlFor="onchange-student-name">Student Name</label>
            <input
              id="onchange-student-name"
              type="text"
              placeholder="Type a student name..."
              value={studentNameInput}
              onChange={handleNameChange}
            />
          </div>

          <div className="live-preview-box" aria-live="polite">
            <div className="preview-row">
              <span className="preview-label">Live Value:</span>
              <span className="preview-value" data-testid="onchange-preview">
                {studentNameInput === '' ? 'No name entered yet.' : studentNameInput}
              </span>
            </div>
            <div className="preview-row">
              <span className="preview-label">Character Count:</span>
              <span className="count-pill count-pill--sm" data-testid="onchange-length">
                {studentNameInput.length} {studentNameInput.length === 1 ? 'char' : 'chars'}
              </span>
            </div>
          </div>

          <div className="button-group button-group--start">
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleClearName}
              disabled={studentNameInput === ''}
            >
              Clear Input
            </button>
          </div>
        </article>

        {/* onSubmit Demo */}
        <article className="panel-card demo-card demo-card--wide">
          <div className="demo-card-head">
            <span className="demo-tag">onSubmit</span>
            <h3 className="demo-card-title">Student Demonstration Form</h3>
          </div>
          <p className="demo-card-desc">
            Calls <code>event.preventDefault()</code> so the browser never reloads, validates all
            required fields, and displays the submitted student summary on success.
          </p>

          <form className="submit-demo-form" onSubmit={handleFormSubmit} noValidate>
            <div className="input-grid">
              <div className="field-group">
                <label htmlFor="submit-student-name">Student Name</label>
                <input
                  id="submit-student-name"
                  name="studentName"
                  type="text"
                  placeholder="e.g. Meera Nair"
                  value={formValues.studentName}
                  onChange={handleFormFieldChange}
                />
              </div>
              <div className="field-group">
                <label htmlFor="submit-student-id">Student ID</label>
                <input
                  id="submit-student-id"
                  name="studentId"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 106"
                  value={formValues.studentId}
                  onChange={handleFormFieldChange}
                />
              </div>
              <div className="field-group">
                <label htmlFor="submit-department">Department</label>
                <input
                  id="submit-department"
                  name="department"
                  type="text"
                  placeholder="e.g. CSE"
                  value={formValues.department}
                  onChange={handleFormFieldChange}
                />
              </div>
            </div>

            <div className="button-group button-group--start">
              <button type="submit" className="btn btn-primary">
                Submit Student
              </button>
              <button type="button" className="btn btn-outline" onClick={handleFormReset}>
                Reset Form
              </button>
            </div>
          </form>

          {formErrors.length > 0 && (
            <div className="validation-banner" role="alert" data-testid="form-errors">
              <p className="validation-title">Submission blocked — please fix:</p>
              <ul className="validation-list">
                {formErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {submittedStudent && (
            <div className="success-banner" role="status" data-testid="form-success">
              <p className="success-title">Form submitted successfully without page reload!</p>
              <dl className="submitted-grid">
                <div>
                  <dt>Student Name</dt>
                  <dd>{submittedStudent.studentName}</dd>
                </div>
                <div>
                  <dt>Student ID</dt>
                  <dd>{submittedStudent.studentId}</dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd>{submittedStudent.department}</dd>
                </div>
              </dl>
            </div>
          )}
        </article>
      </div>

      <div className="comparison-strip">
        <div className="comparison-note">
          <strong>onClick</strong> fires when a user clicks a button or interactive element.
        </div>
        <div className="comparison-note">
          <strong>onChange</strong> fires immediately whenever a form control&apos;s value changes.
        </div>
        <div className="comparison-note">
          <strong>onSubmit</strong> fires when a form is submitted (via button click or Enter key);
          call <code>event.preventDefault()</code> to prevent page reload.
        </div>
      </div>
    </section>
  )
}

export default EventHandling
