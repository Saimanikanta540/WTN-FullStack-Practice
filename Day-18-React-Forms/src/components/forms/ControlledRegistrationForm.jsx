import { useRef, useState } from 'react'
import {
  FIELD_ORDER,
  validateStudentRegistration,
} from '../../utils/studentValidation.js'
import StudentRegistrationForm from './StudentRegistrationForm.jsx'

const initialFormData = {
  studentName: '',
  rollNumber: '',
  email: '',
  department: '',
  gender: '',
}

function ControlledRegistrationForm({ existingRecords, onRegisterStudent }) {
  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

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

  const handleChange = (event) => {
    const { name, value } = event.target
    const nextFormData = {
      ...formData,
      [name]: value,
    }
    setFormData(nextFormData)
    setSuccessMessage('')

    // Re-validate only if that field currently displays an error so feedback updates immediately
    if (errors[name]) {
      const validation = validateStudentRegistration(nextFormData, existingRecords)
      setErrors((prevErrors) => {
        const updated = { ...prevErrors }
        if (validation.errors[name]) {
          updated[name] = validation.errors[name]
        } else {
          delete updated[name]
        }
        return updated
      })
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const { isValid, errors: validationErrors, sanitized } = validateStudentRegistration(
      formData,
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
    onRegisterStudent(sanitized, 'Controlled Form')
    setSuccessMessage(
      `${sanitized.studentName} (${sanitized.rollNumber}) registered using the Controlled Form.`,
    )
    setFormData(initialFormData)
  }

  const handleReset = () => {
    setFormData(initialFormData)
    setErrors({})
    setSuccessMessage('')
  }

  return (
    <div className="form-mode-layout" data-testid="controlled-form-panel">
      <div className="form-main-column">
        {successMessage && (
          <div className="success-banner" role="status" data-testid="controlled-success">
            <p className="success-title">{successMessage}</p>
          </div>
        )}

        <StudentRegistrationForm
          idPrefix="controlled"
          mode="controlled"
          formData={formData}
          errors={errors}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          fieldRefs={fieldRefs}
        />
      </div>

      <aside className="state-preview-panel" aria-label="Live controlled form state preview">
        <p className="preview-panel-eyebrow">Source of Truth: React State</p>
        <h3 className="preview-panel-title">Live State JSON Preview</h3>
        <p className="preview-panel-text">
          Every keystroke updates <code>useState(initialFormData)</code> via a shared{' '}
          <code>handleChange</code> handler, and every input reads its value back from state.
        </p>
        <pre className="json-preview" data-testid="controlled-json-preview">
          <code>{JSON.stringify(formData, null, 2)}</code>
        </pre>
      </aside>
    </div>
  )
}

export default ControlledRegistrationForm
