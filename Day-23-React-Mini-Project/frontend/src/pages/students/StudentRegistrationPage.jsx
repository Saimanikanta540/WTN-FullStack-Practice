import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import BackendStudentForm from '../../components/forms/BackendStudentForm.jsx'
import {
  normalizeBackendStudentPayload,
  validateBackendStudent,
} from '../../utils/studentBackendValidation.js'

const INITIAL_VALUES = {
  studentName: '',
  department: '',
  email: '',
}

function StudentRegistrationPage() {
  const { registerStudent } = useStudents()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
    if (submitError) {
      setSubmitError(null)
    }
  }

  const handleReset = () => {
    setValues(INITIAL_VALUES)
    setFieldErrors({})
    setSubmitError(null)
  }

  const handleSubmit = () => {
    const errors = validateBackendStudent(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmitError(null)
      return Object.keys(errors)[0]
    }

    const payload = normalizeBackendStudentPayload(values)
    setIsSubmitting(true)
    setSubmitError(null)
    setFieldErrors({})

    registerStudent(payload)
      .then((created) => {
        navigate(`/students/${created.studentId}`, {
          replace: true,
          state: {
            noticeTitle: 'Student Registered Successfully',
            notice: `Saved "${created.studentName}" to MySQL with generated ID ${created.studentId}.`,
          },
        })
      })
      .catch((err) => {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors)
        }
        setSubmitError({
          title:
            err.status === 409
              ? 'Duplicate Email Address'
              : err.status === 400
                ? 'Validation Error'
                : err.isNetworkError
                  ? 'Backend Unavailable'
                  : 'Registration Failed',
          message: err.message,
        })
        setIsSubmitting(false)
      })

    return null
  }

  return (
    <div className="page-stack" data-testid="student-registration-page">
      <section className="panel-card">
        <div className="section-header section-header--inline">
          <div>
            <h2 className="panel-title">Register New Student</h2>
            <p className="panel-subtitle">
              Submits a real <code>POST /api/students</code> request through the API Gateway to
              persist the student in <code>studentdb.students</code>.
            </p>
          </div>
          <Link to="/students" className="btn btn-outline btn--sm">
            Cancel
          </Link>
        </div>

        <BackendStudentForm
          values={values}
          fieldErrors={fieldErrors}
          submitError={submitError}
          isSubmitting={isSubmitting}
          submitLabel="Register Student"
          submittingLabel="Saving to Database..."
          onChange={handleChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
          formTestId="registration-form"
        />
      </section>
    </div>
  )
}

export default StudentRegistrationPage
