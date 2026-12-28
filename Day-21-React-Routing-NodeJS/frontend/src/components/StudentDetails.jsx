function getGradeLabel(marks) {
  if (marks >= 90) {
    return 'A+ (Distinction)'
  }
  if (marks >= 80) {
    return 'A (First Class)'
  }
  return 'B (Pass)'
}

function StudentDetails({ student }) {
  const { studentId, studentName, department, email, marks } = student
  const gradeLabel = getGradeLabel(marks)
  const initials = studentName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <section id="student-details" className="details-section" aria-labelledby="details-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Parent-to-Child Props Flow</p>
          <h2 id="details-heading" className="section-title">
            Student Details
          </h2>
          <p className="section-subtitle">
            Detailed profile rendered from a student object passed down through props.
          </p>
        </div>
        <span className="featured-pill">Record #{studentId}</span>
      </div>

      <div className="details-card">
        <div className="details-profile-header">
          <div className="details-avatar" aria-hidden="true">
            {initials}
          </div>
          <div>
            <h3 className="details-name">{studentName}</h3>
            <p className="details-department">Department of {department}</p>
          </div>
          <div className="details-score-box">
            <span className="details-score-label">Overall Score</span>
            <span className="details-score-value">{marks}%</span>
          </div>
        </div>

        <dl className="details-grid">
          <div className="details-item">
            <dt>Student ID</dt>
            <dd>{studentId}</dd>
          </div>
          <div className="details-item">
            <dt>Student Name</dt>
            <dd>{studentName}</dd>
          </div>
          <div className="details-item">
            <dt>Department</dt>
            <dd>{department}</dd>
          </div>
          <div className="details-item">
            <dt>Email Address</dt>
            <dd>{email}</dd>
          </div>
          <div className="details-item">
            <dt>Marks</dt>
            <dd>{marks} / 100</dd>
          </div>
          <div className="details-item">
            <dt>Performance Standing</dt>
            <dd>{gradeLabel}</dd>
          </div>
        </dl>

        <div className="details-progress">
          <div className="progress-label-row">
            <span>Marks Progress Indicator</span>
            <span>{marks} out of 100</span>
          </div>
          <div
            className="progress-track progress-track--lg"
            role="progressbar"
            aria-valuenow={marks}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${studentName} overall marks: ${marks} out of 100`}
          >
            <div
              className="progress-fill progress-fill--high"
              style={{ width: `${marks}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default StudentDetails
