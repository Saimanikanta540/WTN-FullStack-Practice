import { Link, useNavigate, useParams } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'

const VALID_ROUTE_ID_PATTERN = /^[0-9]+$/

function getGradeLabel(marks) {
  if (marks >= 90) return 'A+ (Distinction)'
  if (marks >= 80) return 'A (First Class)'
  return 'B (Pass)'
}

function StudentProfilePage() {
  const { studentId } = useParams()
  const { findStudentByRouteId } = useStudents()
  const navigate = useNavigate()

  const isValidFormat = typeof studentId === 'string' && VALID_ROUTE_ID_PATTERN.test(studentId)
  const student = isValidFormat ? findStudentByRouteId(studentId) : null

  if (!isValidFormat) {
    return (
      <article className="panel-card not-found-card profile-empty-card" data-testid="student-invalid-id">
        <p className="not-found-code">400</p>
        <h2 className="not-found-title">Invalid Student ID</h2>
        <p className="not-found-text">
          The URL identifier <code>{studentId}</code> is not a valid numeric student ID or roll
          number.
        </p>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  if (!student) {
    return (
      <article className="panel-card not-found-card profile-empty-card" data-testid="student-not-found">
        <p className="not-found-code">404</p>
        <h2 className="not-found-title">Student Not Found</h2>
        <p className="not-found-text">
          No student record matches ID <code>{studentId}</code>. Note that newly registered
          students live in memory only and are unavailable after a full browser refresh.
        </p>
        <Link to="/students" className="btn btn-primary">
          Back to Student Directory
        </Link>
      </article>
    )
  }

  const hasMarks = typeof student.marks === 'number'
  const initials = student.studentName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <article className="panel-card profile-card" data-testid="student-profile-page">
      <div className="details-profile-header">
        <div className="details-avatar" aria-hidden="true">
          {initials}
        </div>
        <div>
          <span
            className={`mode-badge ${student.source === 'sample' ? 'mode-badge--controlled' : 'mode-badge--uncontrolled'}`}
          >
            {student.source === 'sample' ? 'Original Sample Record' : 'Newly Registered Record'}
          </span>
          <h2 className="details-name profile-name">{student.studentName}</h2>
          <p className="details-department">Department of {student.department}</p>
        </div>

        <div className="details-score-box">
          <span className="details-score-label">Marks</span>
          <span className="details-score-value">
            {hasMarks ? `${student.marks}%` : 'Not Assigned'}
          </span>
        </div>
      </div>

      <dl className="details-grid">
        <div className="details-item">
          <dt>{student.source === 'sample' ? 'Student ID' : 'Route Identifier'}</dt>
          <dd data-testid="profile-id">{student.studentId ?? student.rollNumber}</dd>
        </div>
        <div className="details-item">
          <dt>Student Name</dt>
          <dd data-testid="profile-name">{student.studentName}</dd>
        </div>
        <div className="details-item">
          <dt>Department</dt>
          <dd>{student.department}</dd>
        </div>
        <div className="details-item">
          <dt>Email Address</dt>
          <dd>{student.email}</dd>
        </div>
        <div className="details-item">
          <dt>Marks</dt>
          <dd data-testid="profile-marks">
            {hasMarks ? `${student.marks} / 100` : 'Not Assigned'}
          </dd>
        </div>
        {hasMarks && (
          <div className="details-item">
            <dt>Performance Standing</dt>
            <dd>{getGradeLabel(student.marks)}</dd>
          </div>
        )}
        {student.rollNumber && (
          <div className="details-item">
            <dt>Roll Number</dt>
            <dd>{student.rollNumber}</dd>
          </div>
        )}
        {student.gender && (
          <div className="details-item">
            <dt>Gender</dt>
            <dd>{student.gender}</dd>
          </div>
        )}
        {student.formType && (
          <div className="details-item">
            <dt>Registration Form</dt>
            <dd>{student.formType}</dd>
          </div>
        )}
        {student.registeredAt && (
          <div className="details-item">
            <dt>Registered At</dt>
            <dd>{student.registeredAt}</dd>
          </div>
        )}
      </dl>

      {hasMarks && (
        <div className="details-progress">
          <div className="progress-label-row">
            <span>Marks Progress Indicator</span>
            <span>{student.marks} out of 100</span>
          </div>
          <div
            className="progress-track progress-track--lg"
            role="progressbar"
            aria-valuenow={student.marks}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${student.studentName} marks: ${student.marks} out of 100`}
          >
            <div
              className="progress-fill progress-fill--high"
              style={{ width: `${student.marks}%` }}
            />
          </div>
        </div>
      )}

      <div className="profile-actions">
        <button type="button" className="btn btn-primary" onClick={() => navigate('/students')}>
          &larr; Back to Student Directory
        </button>
        <Link to="/students/summary" className="btn btn-outline">
          View Summary
        </Link>
      </div>
    </article>
  )
}

export default StudentProfilePage
