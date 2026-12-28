import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import { getStudentById } from '../../api/studentApi.js'
import { getMarksByStudentId } from '../../api/marksApi.js'
import { isAbortError } from '../../api/httpClient.js'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import SuccessMessage from '../../components/ui/SuccessMessage.jsx'
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx'

const POSITIVE_ID_PATTERN = /^[1-9]\d*$/

function StudentProfilePage() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { deleteStudent, refreshStudents } = useStudents()

  const isValidId = typeof studentId === 'string' && POSITIVE_ID_PATTERN.test(studentId)

  const [student, setStudent] = useState(null)
  const [marks, setMarks] = useState([])
  const [marksError, setMarksError] = useState(null)
  const [loading, setLoading] = useState(isValidId)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [noticeTitle] = useState(location.state?.noticeTitle || 'Profile Updated')

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const loadProfile = useCallback(
    async (signal) => {
      if (!isValidId) {
        setLoading(false)
        return
      }
      setLoading(true)
      setError(null)
      setMarksError(null)

      try {
        const fetchedStudent = await getStudentById(studentId, { signal })
        setStudent(fetchedStudent)
        try {
          const fetchedMarks = await getMarksByStudentId(studentId, { signal })
          setMarks(Array.isArray(fetchedMarks) ? fetchedMarks : [])
        } catch (mErr) {
          if (!isAbortError(mErr)) {
            setMarksError(mErr.message || 'Unable to fetch marks for this student.')
          }
        }
      } catch (err) {
        if (isAbortError(err)) {
          return
        }
        setError(err)
        setStudent(null)
      } finally {
        setLoading(false)
      }
    },
    [studentId, isValidId],
  )

  useEffect(() => {
    const controller = new AbortController()
    loadProfile(controller.signal)
    return () => controller.abort()
  }, [loadProfile])

  const handleConfirmDelete = async () => {
    if (!student || isDeleting) {
      return
    }
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteStudent(student.studentId)
      await refreshStudents()
      navigate('/students', {
        replace: true,
        state: {
          notice: `Deleted ${student.studentName} (ID: ${student.studentId}) from the backend database.`,
        },
      })
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete student record.')
      setIsDeleting(false)
    }
  }

  if (!isValidId) {
    return (
      <article className="panel-card not-found-card profile-empty-card" data-testid="student-invalid-id">
        <p className="not-found-code">400</p>
        <h2 className="not-found-title">Invalid Student ID</h2>
        <p className="not-found-text">
          The URL identifier <code>{studentId}</code> is not a valid positive numeric ID.
        </p>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  if (loading) {
    return (
      <article className="panel-card">
        <LoadingSpinner label={`Fetching student #${studentId} from backend...`} />
      </article>
    )
  }

  if (error?.status === 404) {
    return (
      <article className="panel-card not-found-card profile-empty-card" data-testid="student-not-found">
        <p className="not-found-code">404</p>
        <h2 className="not-found-title">Student Not Found</h2>
        <p className="not-found-text">
          No student record with ID <code>{studentId}</code> exists in <code>studentdb.students</code>.
        </p>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  if (error) {
    return (
      <ErrorMessage
        title="Unable to load student profile"
        message={error.message}
        onRetry={() => loadProfile()}
        testId="profile-error"
      />
    )
  }

  if (!student) {
    return null
  }

  const displayDept =
    typeof student.department === 'string' && student.department.trim()
      ? student.department.trim()
      : 'Unassigned'
  const initials = (student.studentName || 'ST')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

  return (
    <div className="page-stack" data-testid="student-profile-page">
      {notice && (
        <SuccessMessage
          title={noticeTitle}
          message={notice}
          onDismiss={() => setNotice('')}
          testId="profile-success-message"
        />
      )}

      <article className="panel-card profile-card">
        <div className="details-profile-header">
          <div className="details-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <span className="mode-badge mode-badge--controlled">Persisted MySQL Record</span>
            <h2 className="details-name profile-name" data-testid="profile-name">
              {student.studentName}
            </h2>
            <p className="details-department">
              Department: {displayDept}
            </p>
          </div>
        </div>

        <dl className="details-grid">
          <div className="details-item">
            <dt>Student ID</dt>
            <dd data-testid="profile-id">{student.studentId}</dd>
          </div>
          <div className="details-item">
            <dt>Student Name</dt>
            <dd>{student.studentName}</dd>
          </div>
          <div className="details-item">
            <dt>Department</dt>
            <dd data-testid="profile-dept">{displayDept}</dd>
          </div>
          <div className="details-item">
            <dt>Email Address</dt>
            <dd data-testid="profile-email">{student.email || 'Not provided'}</dd>
          </div>
        </dl>

        <div className="profile-marks-section">
          <h3 className="subsection-title">Recorded Marks (from Marks Service)</h3>
          {marksError ? (
            <p className="field-hint">{marksError}</p>
          ) : marks.length === 0 ? (
            <p className="field-hint">
              No marks records are currently stored for student ID {student.studentId}.
            </p>
          ) : (
            <ul className="profile-marks-list">
              {marks.map((entry) => (
                <li key={entry.marksId}>
                  <span>Marks ID #{entry.marksId} — Course #{entry.courseId}</span>
                  <strong>{entry.marks} / 100</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="profile-actions">
          <Link
            to={`/students/${student.studentId}/edit`}
            className="btn btn-primary"
            data-testid="profile-edit-btn"
          >
            Edit Student
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setDeleteError(null)
              setShowDeleteConfirm(true)
            }}
            data-testid="profile-delete-btn"
          >
            Delete Student
          </button>
          <Link to="/students" className="btn btn-outline">
            &larr; Back to Directory
          </Link>
        </div>
      </article>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Student Record"
        studentName={student.studentName}
        studentId={student.studentId}
        isPending={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setShowDeleteConfirm(false)
            setDeleteError(null)
          }
        }}
      />
    </div>
  )
}

export default StudentProfilePage
