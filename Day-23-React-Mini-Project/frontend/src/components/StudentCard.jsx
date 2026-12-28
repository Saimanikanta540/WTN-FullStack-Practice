import { Link } from 'react-router-dom'

function getInitials(name) {
  const safeName = typeof name === 'string' && name.trim() ? name.trim() : 'ST'
  return safeName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function StudentCard({
  studentId,
  studentName,
  department,
  email,
  marks = null,
  onDelete,
  showActions = true,
}) {
  const initials = getInitials(studentName)
  const displayDept = typeof department === 'string' && department.trim() ? department.trim() : 'Unassigned'
  const displayEmail = typeof email === 'string' && email.trim() ? email.trim() : 'Not provided'
  const hasMarks = typeof marks === 'number' && Number.isFinite(marks)

  return (
    <article className="student-card" data-student-id={studentId} data-testid={`student-card-${studentId}`}>
      <div className="student-card-header">
        <div className="student-identity">
          <div className="student-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h3 className="student-name">{studentName || 'Unnamed Student'}</h3>
            <p className="student-id">ID: {studentId}</p>
          </div>
        </div>
        <span className={`department-badge ${displayDept === 'Unassigned' ? 'department-badge--muted' : ''}`}>
          {displayDept}
        </span>
      </div>

      <dl className="student-card-info">
        <div>
          <dt>Email</dt>
          <dd className="student-email">{displayEmail}</dd>
        </div>
        {hasMarks && (
          <div>
            <dt>Marks</dt>
            <dd className="student-marks-value">{marks} / 100</dd>
          </div>
        )}
      </dl>

      {hasMarks && (
        <div className="progress-group">
          <div className="progress-label-row">
            <span>Academic Score</span>
            <span>{marks}%</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={marks}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${studentName} marks: ${marks} out of 100`}
          >
            <div
              className={`progress-fill ${marks >= 90 ? 'progress-fill--high' : marks >= 80 ? 'progress-fill--good' : 'progress-fill--standard'}`}
              style={{ width: `${Math.min(100, Math.max(0, marks))}%` }}
            />
          </div>
        </div>
      )}

      {showActions && (
        <div className="student-card-footer student-card-actions">
          <Link to={`/students/${studentId}`} className="card-profile-link" data-testid={`view-student-${studentId}`}>
            View Profile
          </Link>
          <Link to={`/students/${studentId}/edit`} className="card-edit-link" data-testid={`edit-student-${studentId}`}>
            Edit
          </Link>
          {typeof onDelete === 'function' && (
            <button
              type="button"
              className="card-delete-btn"
              onClick={() => onDelete({ studentId, studentName, department, email })}
              data-testid={`delete-student-${studentId}`}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  )
}

export default StudentCard
