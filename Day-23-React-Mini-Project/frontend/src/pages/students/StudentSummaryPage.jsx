import { Link } from 'react-router-dom'
import useStudents from '../../hooks/useStudents.js'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'

function StudentSummaryPage() {
  const {
    totalStudentCount,
    departmentCount,
    departmentCounts,
    loading,
    error,
    refreshStudents,
  } = useStudents()

  if (loading && totalStudentCount === 0) {
    return (
      <section className="panel-card">
        <LoadingSpinner label="Computing summary from live backend records..." />
      </section>
    )
  }

  if (error && totalStudentCount === 0) {
    return (
      <ErrorMessage
        title="Unable to load summary"
        message={error.message}
        onRetry={refreshStudents}
      />
    )
  }

  const entries = Object.entries(departmentCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

  return (
    <div className="page-stack" data-testid="student-summary-page">
      <section className="panel-card">
        <div className="section-header section-header--inline">
          <div>
            <h2 className="panel-title">Department Distribution</h2>
            <p className="panel-subtitle">
              Computed across all {totalStudentCount} persisted students returned by{' '}
              <code>GET /api/students</code>. Legacy records with NULL department are grouped as{' '}
              <strong>Unassigned</strong>.
            </p>
          </div>
          <Link to="/students/register" className="btn btn-primary btn--sm">
            Register Student
          </Link>
        </div>

        <div className="summary-grid">
          <article className="summary-card">
            <p className="summary-label">Total Students</p>
            <p className="summary-value">{totalStudentCount}</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Assigned Departments</p>
            <p className="summary-value">{departmentCount}</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Unassigned Department</p>
            <p className="summary-value">{departmentCounts.Unassigned || 0}</p>
          </article>
        </div>

        <div className="dept-breakdown-list">
          {entries.map(([dept, count]) => {
            const pct = totalStudentCount > 0 ? Math.round((count / totalStudentCount) * 100) : 0
            return (
              <div key={dept} className="dept-breakdown-row">
                <div className="dept-breakdown-label">
                  <span>{dept}</span>
                  <strong>
                    {count} ({pct}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill progress-fill--good" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default StudentSummaryPage
