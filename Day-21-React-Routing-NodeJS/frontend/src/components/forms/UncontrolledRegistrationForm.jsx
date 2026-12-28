import { useRef, useState } from 'react'
import {
  FIELD_ORDER,
  validateStudentRegistration,
} from '../../utils/studentValidation.js'
import StudentRegistrationForm from './StudentRegistrationForm.jsx'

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

function UncontrolledRegistrationForm({ existingRecords, onRegisterStudent }) {
  // Only validation errors, submitted preview JSON, and status messages use React state.
  // Input values themselves live in the DOM and are read via FormData on submit.
  const [errors, setErrors] = useState({})
  const [submittedValues, setSubmittedValues] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  const formRef = useRef(null)
  const nameRef = useRef(null)
  const rollRef = useRef(null)
  const emailRef = useRef(null)
  const departmentRef = useRef(null)
  const genderRef = useRef(null)

  const fieldRefs = {
    studentName: nameRef,
    rollNumber: rollRef,
    email: emailRef,
    department: departmentRef,
    gender: genderRef,
  }

  const handleFieldInput = (event) => {
    const fieldName = event.target.name
    if (!errors[fieldName] || !formRef.current) {
      return
    }

    const currentValues = readFormDataValues(formRef.current)
    const validation = validateStudentRegistration(currentValues, existingRecords)
    setErrors((prevErrors) => {
      const updated = { ...prevErrors }
      if (validation.errors[fieldName]) {
        updated[fieldName] = validation.errors[fieldName]
      } else {
        delete updated[fieldName]
      }
      return updated
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!formRef.current) {
      return
    }

    const retrievedValues = readFormDataValues(formRef.current)
    const { isValid, errors: validationErrors, sanitized } = validateStudentRegistration(
      retrievedValues,
      existingRecords,
    )

    if (!isValid) {
      setErrors(validationErrors)
      setSuccessMessage('')
      const firstInvalidField = FIELD_ORDER.find((field) => validationErrors[field])
      if (firstInvalidField) {
        fieldRefs[firstInvalidField].current?.focus()
      }
      return
    }

    setErrors({})
    setSubmittedValues(sanitized)
    onRegisterStudent(sanitized, 'Uncontrolled Form')
    setSuccessMessage(
      `${sanitized.studentName} (${sanitized.rollNumber}) registered using the Uncontrolled Form.`,
    )
    formRef.current.reset()
  }

  const handleReset = () => {
    formRef.current?.reset()
    setErrors({})
    setSubmittedValues(null)
    setSuccessMessage('')
  }

  return (
    <div className="form-mode-layout" data-testid="uncontrolled-form-panel">
      <div className="form-main-column">
        {successMessage && (
          <div className="success-banner" role="status" data-testid="uncontrolled-success">
            <p className="success-title">{successMessage}</p>
          </div>
        )}

        <StudentRegistrationForm
          idPrefix="uncontrolled"
          mode="uncontrolled"
          errors={errors}
          onFieldInput={handleFieldInput}
          onSubmit={handleSubmit}
          onReset={handleReset}
          formRef={formRef}
          fieldRefs={fieldRefs}
        />
      </div>

      <aside
        className="state-preview-panel"
        aria-label="Uncontrolled submitted form values preview"
      >
        <p className="preview-panel-eyebrow">Source of Truth: Browser DOM</p>
        <h3 className="preview-panel-title">Submitted FormData JSON</h3>
        <p className="preview-panel-text">
          Inputs use <code>defaultValue</code> and <code>defaultChecked</code>. Typing does not
          update React state; values are read on submission via <code>new FormData(formRef.current)</code>.
        </p>
        {submittedValues ? (
          <pre className="json-preview" data-testid="uncontrolled-json-preview">
            <code>{JSON.stringify(submittedValues, null, 2)}</code>
          </pre>
        ) : (
          <div className="json-empty-box" data-testid="uncontrolled-json-empty">
            Submit a valid registration to inspect the retrieved FormData JSON values.
          </div>
        )}
      </aside>
    </div>
  )
}

export default UncontrolledRegistrationForm
