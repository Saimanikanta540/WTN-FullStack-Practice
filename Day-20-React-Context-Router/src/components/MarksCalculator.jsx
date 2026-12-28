import { useState } from 'react'

const PASSING_MARKS = 40
const MAX_MARKS_PER_SUBJECT = 100
const SUBJECT_COUNT = 3
const MAX_TOTAL_MARKS = MAX_MARKS_PER_SUBJECT * SUBJECT_COUNT

function validateSubjectMark(rawValue, label) {
  const trimmed = rawValue.trim()
  if (trimmed === '') {
    return { value: null, error: `${label} is required and cannot be empty.` }
  }

  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) {
    return { value: null, error: `${label} must be a valid number.` }
  }

  if (parsed < 0 || parsed > MAX_MARKS_PER_SUBJECT) {
    return {
      value: null,
      error: `${label} must be between 0 and ${MAX_MARKS_PER_SUBJECT}.`,
    }
  }

  return { value: parsed, error: null }
}

function formatTotal(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function MarksCalculator() {
  const [subject1, setSubject1] = useState('')
  const [subject2, setSubject2] = useState('')
  const [subject3, setSubject3] = useState('')

  const handleReset = () => {
    setSubject1('')
    setSubject2('')
    setSubject3('')
  }

  const allEmpty = subject1.trim() === '' && subject2.trim() === '' && subject3.trim() === ''

  const validationResults = [
    validateSubjectMark(subject1, 'Subject 1'),
    validateSubjectMark(subject2, 'Subject 2'),
    validateSubjectMark(subject3, 'Subject 3'),
  ]

  const validationErrors = allEmpty
    ? []
    : validationResults.map((result) => result.error).filter(Boolean)

  const hasValidMarks = !allEmpty && validationErrors.length === 0

  const numericMarks = hasValidMarks ? validationResults.map((result) => result.value) : []
  const totalMarks = hasValidMarks
    ? numericMarks.reduce((sum, mark) => sum + mark, 0)
    : null
  const averageMarks = hasValidMarks ? totalMarks / SUBJECT_COUNT : null
  const percentage = hasValidMarks ? (totalMarks / MAX_TOTAL_MARKS) * 100 : null
  const isPass = hasValidMarks
    ? numericMarks.every((mark) => mark >= PASSING_MARKS)
    : false

  return (
    <section id="calculator" className="interactive-section" aria-labelledby="calculator-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Exercise 3 — Controlled Inputs &amp; Derived Values</p>
          <h2 id="calculator-heading" className="section-title">
            Marks Calculator
          </h2>
          <p className="section-subtitle">
            Enter marks (0–100) for all three subjects. Passing requires at least{' '}
            <strong>{PASSING_MARKS}</strong> marks in every subject.
          </p>
        </div>
        <span className="featured-pill">Pass Threshold: {PASSING_MARKS}</span>
      </div>

      <div className="panel-card calculator-layout">
        <form
          className="calculator-form"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          <div className="input-grid">
            <div className="field-group">
              <label htmlFor="subject-1">Subject 1</label>
              <input
                id="subject-1"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 85"
                value={subject1}
                onChange={(event) => setSubject1(event.target.value)}
                aria-invalid={!allEmpty && Boolean(validationResults[0].error)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="subject-2">Subject 2</label>
              <input
                id="subject-2"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 92"
                value={subject2}
                onChange={(event) => setSubject2(event.target.value)}
                aria-invalid={!allEmpty && Boolean(validationResults[1].error)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="subject-3">Subject 3</label>
              <input
                id="subject-3"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 78"
                value={subject3}
                onChange={(event) => setSubject3(event.target.value)}
                aria-invalid={!allEmpty && Boolean(validationResults[2].error)}
              />
            </div>
          </div>

          <div className="calculator-actions">
            <button type="button" className="btn btn-outline" onClick={handleReset}>
              Reset Calculator
            </button>
            <p className="helper-text">
              Total, average, percentage, and result are derived directly from input state.
            </p>
          </div>
        </form>

        <div className="calculator-results" aria-live="polite">
          {allEmpty && (
            <div className="neutral-banner">
              Enter numeric marks between 0 and 100 for Subject 1, Subject 2, and Subject 3 to
              calculate results.
            </div>
          )}

          {validationErrors.length > 0 && (
            <div className="validation-banner" role="alert">
              <p className="validation-title">Please fix the following input issues:</p>
              <ul className="validation-list">
                {validationErrors.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}

          {hasValidMarks && (
            <div className="results-panel">
              <div className="results-metrics">
                <article className="metric-box">
                  <p className="metric-label">Total Marks</p>
                  <p className="metric-value" data-testid="calc-total">
                    {formatTotal(totalMarks)} / {MAX_TOTAL_MARKS}
                  </p>
                </article>
                <article className="metric-box">
                  <p className="metric-label">Average Marks</p>
                  <p className="metric-value" data-testid="calc-average">
                    {averageMarks.toFixed(2)} / {MAX_MARKS_PER_SUBJECT}
                  </p>
                </article>
                <article className="metric-box">
                  <p className="metric-label">Percentage</p>
                  <p className="metric-value" data-testid="calc-percentage">
                    {percentage.toFixed(2)}%
                  </p>
                </article>
              </div>

              <div
                className={`result-badge-bar ${isPass ? 'result-pass' : 'result-fail'}`}
                data-testid="calc-result"
              >
                <span className="result-label">Result Status:</span>
                <span className="result-pill">{isPass ? 'PASS' : 'FAIL'}</span>
                <span className="result-reason">
                  {isPass
                    ? `All three subjects meet the minimum score of ${PASSING_MARKS}.`
                    : `At least one subject is below the passing mark of ${PASSING_MARKS}.`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default MarksCalculator
