import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import { getStudentById } from '../../api/studentApi.js'
import { isAbortError } from '../../api/httpClient.js'
import BackendStudentForm from '../../components/forms/BackendStudentForm.jsx'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import {
  normalizeBackendStudentPayload,
  validateBackendStudent,
} from '../../utils/studentBackendValidation.js'

const POSITIVE_ID_PATTERN = /^[1-9]\d*$/

function StudentEditPage() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const { updateStudent, refreshStudents } = useStudents()

  const isValidId = typeof studentId === 'string' && POSITIVE_ID_PATTERN.test(studentId)

  const [values, setValues] = useState({ studentName: '', department: '', email: '' })
  const [originalValues, setOriginalValues] = useState(null)
  const [loading, setLoading] = useState(isValidId)
  const [loadError, setLoadError] = useState(null)

  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchStudent = useCallback(
    async (signal) => {
      if (!isValidId) {
        setLoading(false)
        return
      }
      setLoading(true)
      setLoadError(null)
      try {
        const fetched = await getStudentById(studentId, { signal })
        const initial = {
          studentName: fetched.studentName ?? '',
          department: fetched.department ?? '',
          email: fetched.email ?? '',
        }
        setValues(initial)
        setOriginalValues(initial)
      } catch (err) {
        if (isAbortError(err)) return
        setLoadError(err)
      } finally {
        setLoading(false)
      }
    },
    [studentId, isValidId],
  )

  useEffect(() => {
    const controller = new AbortController()
    fetchStudent(controller.signal)
    return () => controller.abort()
  }, [fetchStudent])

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
    if (originalValues) {
      setValues(originalValues)
    }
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

    updateStudent(studentId, payload)
      .then(async (updated) => {
        await refreshStudents()
        navigate(`/students/${updated.studentId}`, {
          replace: true,
          state: {
            notice: `Updated "${updated.studentName}" (ID: ${updated.studentId}) in MySQL.`,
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
              : err.status === 404
                ? 'Student Not Found'
                : err.status === 400
                  ? 'Validation Error'
                  : 'Update Failed',
          message: err.message,
        })
        setIsSubmitting(false)
      })

    return null
  }

  if (!isValidId) {
    return (
      <article className="panel-card not-found-card profile-empty-card">
        <p className="not-found-code">400</p>
        <h2 className="not-found-title">Invalid Student ID</h2>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  if (loading) {
    return (
      <article className="panel-card">
        <LoadingSpinner label={`Loading student #${studentId} for editing...`} />
      </article>
    )
  }

  if (loadError?.status === 404) {
    return (
      <article className="panel-card not-found-card profile-empty-card" data-testid="edit-student-not-found">
        <p className="not-found-code">404</p>
        <h2 className="not-found-title">Student Not Found</h2>
        <p className="not-found-text">
          Cannot edit ID <code>{studentId}</code> because it does not exist in the database.
        </p>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  if (loadError) {
    return (
      <ErrorMessage
        title="Unable to load student for editing"
        message={loadError.message}
        onRetry={() => fetchStudent()}
      />
    )
  }

  return (
    <section className="panel-card" data-testid="student-edit-page">
      <div className="section-header section-header--inline">
        <div>
          <h2 className="panel-title">Edit Student #{studentId}</h2>
          <p className="panel-subtitle">
            Updates the record via <code>PUT /api/students/{studentId}</code> through the API Gateway.
          </p>
        </div>
        <Link to={`/students/${studentId}`} className="btn btn-outline btn--sm">
          Cancel
        </Link>
      </div>

      <BackendStudentForm
        values={values}
        fieldErrors={fieldErrors}
        submitError={submitError}
        isSubmitting={isSubmitting}
        submitLabel="Save Changes"
        submittingLabel="Updating Record..."
        resetLabel="Revert Changes"
        onChange={handleChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
        formTestId="edit-student-form"
      />
    </section>
  )
}

export default StudentEditPage
