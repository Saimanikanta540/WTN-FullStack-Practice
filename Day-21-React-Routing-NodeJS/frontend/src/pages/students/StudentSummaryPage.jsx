import { Link } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'

function StudentSummaryPage() {
  const { sampleStudents, registeredStudents } = useStudents()

  const deptCounts = {}
  for (const s of sampleStudents) {
    deptCounts[s.department] = (deptCounts[s.department] ?? 0) + 1
  }
  for (const r of registeredStudents) {
    deptCounts[r.department] = (deptCounts[r.department] ?? 0) + 1
  }

  // Marks metrics are calculated strictly from students who have assigned marks.
  const scoredStudents = sampleStudents.filter((s) => typeof s.marks === 'number')
  const totalMarks = scoredStudents.reduce((sum, s) => sum + s.marks, 0)
  const averageMarks =
    scoredStudents.length > 0 ? (totalMarks / scoredStudents.length).toFixed(1) : 'N/A'
  const highestMarks =
    scoredStudents.length > 0 ? Math.max(...scoredStudents.map((s) => s.marks)) : 'N/A'
  const lowestMarks =
    scoredStudents.length > 0 ? Math.min(...scoredStudents.map((s) => s.marks)) : 'N/A'

  return (
    <div className="page-stack" data-testid="student-summary-page">
      <div className="summary-grid">
        <article className="summary-card">
          <p className="summary-label">Average Marks (Scored)</p>
          <p className="summary-value" data-testid="summary-avg-marks">
            {averageMarks}
          </p>
          <p className="summary-detail">Based on {scoredStudents.length} assigned records</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Highest Marks</p>
          <p className="summary-value">{highestMarks}</p>
          <p className="summary-detail">Out of 100</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Lowest Marks</p>
          <p className="summary-value">{lowestMarks}</p>
          <p className="summary-detail">Out of 100</p>
        </article>
      </div>

      <article className="panel-card demo-card">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Department Distribution</p>
            <h2 className="demo-card-title">Students by Department</h2>
          </div>
          <Link to="/students/register" className="btn btn-primary btn--sm">
            Register New Student
          </Link>
        </div>

        <div className="dept-summary-grid">
          {Object.entries(deptCounts).map(([dept, count]) => (
            <div key={dept} className="dept-summary-item">
              <span className="department-badge">{dept}</span>
              <span className="dept-summary-count">
                {count} {count === 1 ? 'student' : 'students'}
              </span>
            </div>
          ))}
        </div>

        <p className="helper-text">
          Newly registered students ({registeredStudents.length}) are included in department counts
          but excluded from average/highest/lowest marks until marks are assigned.
        </p>
      </article>
    </div>
  )
}

export default StudentSummaryPage
