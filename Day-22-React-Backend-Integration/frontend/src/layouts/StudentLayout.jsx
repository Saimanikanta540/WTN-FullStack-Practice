import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import useStudents from '../hooks/useStudents.js'

const SUB_NAV_ITEMS = [
  { to: '/students', label: 'Directory', end: true },
  { to: '/students/register', label: 'Register Student' },
  { to: '/students/summary', label: 'Summary' },
]

function StudentLayout() {
  const { totalStudentCount, departmentCount, loading, error, findStudentByRouteId } =
    useStudents()
  const location = useLocation()
  const { studentId } = useParams()

  const isEditRoute = location.pathname.endsWith('/edit')
  const activeProfileStudent = studentId ? findStudentByRouteId(studentId) : null

  const crumbs = []
  if (location.pathname === '/students/register') {
    crumbs.push({ label: 'Register Student' })
  } else if (location.pathname === '/students/summary') {
    crumbs.push({ label: 'Summary' })
  } else if (studentId) {
    const label = activeProfileStudent ? activeProfileStudent.studentName : `Student ${studentId}`
    if (isEditRoute) {
      crumbs.push({ label, to: `/students/${studentId}` })
      crumbs.push({ label: 'Edit' })
    } else {
      crumbs.push({ label })
    }
  }

  return (
    <div className="page-stack student-layout" data-testid="student-layout">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Protected Nested Routes — /students/*</p>
          <h1 className="page-title">Student Dashboard</h1>
          <p className="section-subtitle">
            Live student records loaded from MySQL through the Spring Cloud API Gateway.
            Authentication uses simulated frontend Demo Auth.
          </p>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav className="breadcrumbs" aria-label="Breadcrumb" data-testid="breadcrumbs">
        <Link to="/">Home</Link>
        <span className="breadcrumb-sep" aria-hidden="true">
          &gt;
        </span>
        {crumbs.length > 0 ? (
          <>
            <Link to="/students">Students</Link>
            {crumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="breadcrumb-part">
                <span className="breadcrumb-sep" aria-hidden="true">
                  &gt;
                </span>
                {crumb.to ? (
                  <Link to={crumb.to}>{crumb.label}</Link>
                ) : (
                  <span className="breadcrumb-current" aria-current="page">
                    {crumb.label}
                  </span>
                )}
              </span>
            ))}
          </>
        ) : (
          <span className="breadcrumb-current" aria-current="page">
            Students
          </span>
        )}
      </nav>

      {/* Shared API-backed Student Summary */}
      <div className="summary-grid" aria-label="Live student summary">
        <article className="summary-card">
          <p className="summary-label">Persisted Students</p>
          <p className="summary-value" data-testid="layout-total-count">
            {loading && totalStudentCount === 0 ? '…' : error && totalStudentCount === 0 ? '—' : totalStudentCount}
          </p>
          <p className="summary-detail">Stored in studentdb.students</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Active Departments</p>
          <p className="summary-value" data-testid="layout-dept-count">
            {loading && totalStudentCount === 0 ? '…' : error && totalStudentCount === 0 ? '—' : departmentCount}
          </p>
          <p className="summary-detail">Non-null distinct department values</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Data Source</p>
          <p className="summary-value summary-value--status">
            {error ? 'Unavailable' : loading ? 'Syncing…' : 'Live API'}
          </p>
          <p className="summary-detail">Spring Boot Gateway &rarr; Eureka</p>
        </article>
      </div>

      {/* Persistent Student Sub-Navigation */}
      <nav className="student-subnav" aria-label="Student dashboard sections">
        {SUB_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `subnav-link ${isActive ? 'subnav-link--active' : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Nested Route Outlet */}
      <div key={location.pathname} className="route-transition-panel">
        <Outlet />
      </div>
    </div>
  )
}

export default StudentLayout
