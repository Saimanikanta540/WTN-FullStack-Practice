import { Link, NavLink, Outlet, useLocation, useParams } from 'react-router-dom'
import useStudents from '../hooks/useStudents.js'

const SUB_NAV_ITEMS = [
  { to: '/students', label: 'Directory', end: true },
  { to: '/students/register', label: 'Register Student' },
  { to: '/students/summary', label: 'Summary' },
]

function StudentLayout() {
  const {
    originalStudentCount,
    registeredStudentCount,
    totalStudentCount,
    findStudentByRouteId,
  } = useStudents()
  const location = useLocation()
  const { studentId } = useParams()

  const activeProfileStudent = studentId ? findStudentByRouteId(studentId) : null

  let currentCrumb = null
  if (location.pathname === '/students/register') {
    currentCrumb = 'Register Student'
  } else if (location.pathname === '/students/summary') {
    currentCrumb = 'Summary'
  } else if (studentId) {
    currentCrumb = activeProfileStudent ? activeProfileStudent.studentName : `Student ${studentId}`
  }

  return (
    <div className="page-stack student-layout" data-testid="student-layout">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Protected Nested Routes — /students/*</p>
          <h1 className="page-title">Student Dashboard</h1>
          <p className="section-subtitle">
            Persistent parent layout rendered around child routes via React Router{' '}
            <code>&lt;Outlet /&gt;</code>.
          </p>
        </div>
      </div>

      {/* Breadcrumbs */}
      <nav className="breadcrumbs" aria-label="Breadcrumb" data-testid="breadcrumbs">
        <Link to="/">Home</Link>
        <span className="breadcrumb-sep" aria-hidden="true">
          &gt;
        </span>
        {currentCrumb ? (
          <>
            <Link to="/students">Students</Link>
            <span className="breadcrumb-sep" aria-hidden="true">
              &gt;
            </span>
            <span className="breadcrumb-current" aria-current="page">
              {currentCrumb}
            </span>
          </>
        ) : (
          <span className="breadcrumb-current" aria-current="page">
            Students
          </span>
        )}
      </nav>

      {/* Shared Student Summary */}
      <div className="summary-grid" aria-label="Shared student counts">
        <article className="summary-card">
          <p className="summary-label">Original Sample Students</p>
          <p className="summary-value" data-testid="layout-original-count">
            {originalStudentCount}
          </p>
          <p className="summary-detail">Unchanged sample records (IDs 101–105)</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Newly Registered Students</p>
          <p className="summary-value" data-testid="layout-registered-count">
            {registeredStudentCount}
          </p>
          <p className="summary-detail">In-memory via StudentContext</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Total Students</p>
          <p className="summary-value" data-testid="layout-total-count">
            {totalStudentCount}
          </p>
          <p className="summary-detail">Available across all nested routes</p>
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

      {/* Nested Route Outlet with subtle CSS transition */}
      <div key={location.pathname} className="route-transition-panel">
        <Outlet />
      </div>
    </div>
  )
}

export default StudentLayout
