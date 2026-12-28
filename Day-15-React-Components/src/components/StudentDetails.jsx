import { students } from '../data/students.js'

function getGradeLabel(marks) {
  if (marks >= 90) {
    return 'A+ (Distinction)'
  }
  if (marks >= 80) {
    return 'A (First Class)'
  }
  return 'B (Pass)'
}

function StudentDetails() {
  const featuredStudent = students[0]
  const gradeLabel = getGradeLabel(featuredStudent.marks)

  return (
    <section id="student-details" className="details-section" aria-labelledby="details-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Predefined Profile View</p>
          <h2 id="details-heading" className="section-title">
            Student Details
          </h2>
          <p className="section-subtitle">
            Detailed static profile displayed with JSX expressions for one predefined record.
          </p>
        </div>
        <span className="featured-pill">Record #{featuredStudent.studentId}</span>
      </div>

      <div className="details-card">
        <div className="details-profile-header">
          <div className="details-avatar" aria-hidden="true">
            {featuredStudent.studentName
              .split(' ')
              .map((part) => part[0])
              .join('')
              .toUpperCase()}
          </div>
          <div>
            <h3 className="details-name">{featuredStudent.studentName}</h3>
            <p className="details-department">Department of {featuredStudent.department}</p>
          </div>
          <div className="details-score-box">
            <span className="details-score-label">Overall Score</span>
            <span className="details-score-value">{featuredStudent.marks}%</span>
          </div>
        </div>

        <dl className="details-grid">
          <div className="details-item">
            <dt>Student ID</dt>
            <dd>{featuredStudent.studentId}</dd>
          </div>
          <div className="details-item">
            <dt>Student Name</dt>
            <dd>{featuredStudent.studentName}</dd>
          </div>
          <div className="details-item">
            <dt>Department</dt>
            <dd>{featuredStudent.department}</dd>
          </div>
          <div className="details-item">
            <dt>Email Address</dt>
            <dd>{featuredStudent.email}</dd>
          </div>
          <div className="details-item">
            <dt>Marks</dt>
            <dd>{featuredStudent.marks} / 100</dd>
          </div>
          <div className="details-item">
            <dt>Performance Standing</dt>
            <dd>{gradeLabel}</dd>
          </div>
        </dl>

        <div className="details-progress">
          <div className="progress-label-row">
            <span>Marks Progress Indicator</span>
            <span>{featuredStudent.marks} out of 100</span>
          </div>
          <div
            className="progress-track progress-track--lg"
            role="progressbar"
            aria-valuenow={featuredStudent.marks}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${featuredStudent.studentName} overall marks: ${featuredStudent.marks} out of 100`}
          >
            <div
              className="progress-fill progress-fill--high"
              style={{ width: `${featuredStudent.marks}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default StudentDetails
