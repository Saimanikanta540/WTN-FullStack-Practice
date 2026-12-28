import { Link } from 'react-router-dom'

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function getPerformanceClass(marks) {
  if (marks >= 90) {
    return 'progress-fill--high'
  }
  if (marks >= 80) {
    return 'progress-fill--good'
  }
  return 'progress-fill--standard'
}

function StudentCard({ studentId, studentName, department, email, marks }) {
  const initials = getInitials(studentName)
  const progressClass = getPerformanceClass(marks)

  return (
    <article className="student-card" data-student-id={studentId}>
      <div className="student-card-header">
        <div className="student-identity">
          <div className="student-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h3 className="student-name">{studentName}</h3>
            <p className="student-id">ID: {studentId}</p>
          </div>
        </div>
        <span className="department-badge">{department}</span>
      </div>

      <dl className="student-card-info">
        <div>
          <dt>Email</dt>
          <dd className="student-email">{email}</dd>
        </div>
        <div>
          <dt>Marks</dt>
          <dd className="student-marks-value">{marks} / 100</dd>
        </div>
      </dl>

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
          <div className={`progress-fill ${progressClass}`} style={{ width: `${marks}%` }} />
        </div>
      </div>

      <div className="student-card-footer">
        <Link to={`/students/${studentId}`} className="card-profile-link">
          View Profile &rarr;
        </Link>
      </div>
    </article>
  )
}

export default StudentCard
