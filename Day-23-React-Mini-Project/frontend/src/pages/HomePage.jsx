import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import useStudents from '../hooks/useStudents.js'
import useCourses from '../hooks/useCourses.js'
import { getAllMarks } from '../api/marksApi.js'
import { API_BASE_URL, isAbortError } from '../api/httpClient.js'

const QUICK_ACTIONS = [
  {
    to: '/students/register',
    title: 'Register Student',
    description: 'Persist a new student record in MySQL via the API Gateway.',
    cta: 'Open Form',
    accent: true,
  },
  {
    to: '/students',
    title: 'Student Directory',
    description: 'Search, filter, sort, paginate, edit, and delete persisted students.',
    cta: 'Browse Students',
  },
  {
    to: '/courses',
    title: 'Courses Catalog',
    description: 'View live course records owned by the Course microservice.',
    cta: 'Explore Courses',
  },
  {
    to: '/marks',
    title: 'Marks & Events',
    description: 'Inspect marks records and observed Kafka registration events.',
    cta: 'View Marks',
  },
]

function HomePage() {
  const { user, isAuthenticated } = useAuth()
  const {
    totalStudentCount,
    departmentCount,
    loading: studentsLoading,
    error: studentsError,
    refreshStudents,
  } = useStudents()
  const {
    totalCourseCount,
    loading: coursesLoading,
    error: coursesError,
    refreshCourses,
  } = useCourses()

  const [marksState, setMarksState] = useState({
    loading: true,
    error: null,
    count: 0,
  })

  const fetchMarks = useCallback(async (signal) => {
    setMarksState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await getAllMarks({ signal })
      setMarksState({
        loading: false,
        error: null,
        count: Array.isArray(data) ? data.length : 0,
      })
    } catch (err) {
      if (isAbortError(err)) return
      setMarksState({ loading: false, error: err, count: 0 })
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchMarks(controller.signal)
    return () => controller.abort()
  }, [fetchMarks])

  const handleRefreshAll = () => {
    refreshStudents()
    refreshCourses()
    fetchMarks()
  }

  const getStatusBadge = (loading, error) => {
    if (loading) return { label: 'Checking…', cls: 'status-pill--pending' }
    if (error) return { label: 'Unavailable', cls: 'status-pill--error' }
    return { label: 'Connected', cls: 'status-pill--ok' }
  }

  const studentStatus = getStatusBadge(studentsLoading, studentsError)
  const courseStatus = getStatusBadge(coursesLoading, coursesError)
  const marksStatus = getStatusBadge(marksState.loading, marksState.error)

  return (
    <div className="page-stack" data-testid="home-page">
      {/* Executive Welcome Banner */}
      <section className="hero-banner">
        <div className="hero-copy">
          <p className="section-eyebrow">EduManage · Academic Administration</p>
          <h1 className="hero-title">Student Management Dashboard</h1>
          <p className="hero-subtitle">
            Consolidated React &amp; Spring Boot microservices workspace for managing persisted
            student records, exploring courses and marks, and reviewing Day 15–22 React concepts.
          </p>
          <div className="hero-actions">
            <Link to="/students/register" className="btn btn-primary">
              + Register Student
            </Link>
            <Link to="/students" className="btn btn-secondary">
              Open Directory
            </Link>
            <Link to="/learning-lab" className="btn btn-outline">
              Learning Lab
            </Link>
          </div>
        </div>

        <aside className="hero-auth-card" aria-label="Session status">
          <p className="auth-card-label">Frontend Session (Simulated)</p>
          <div className="auth-card-row">
            <span className={`mode-badge ${isAuthenticated ? 'mode-badge--controlled' : 'mode-badge--neutral'}`}>
              {isAuthenticated ? 'Signed In' : 'Guest Mode'}
            </span>
          </div>
          {isAuthenticated ? (
            <p className="auth-card-text">
              Active session for <strong>{user.name}</strong>. Protected routes under{' '}
              <code>/students/*</code> are unlocked in this browser tab.
            </p>
          ) : (
            <p className="auth-card-text">
              Sign in with the fictional demo account to access protected student management
              routes. Note: backend APIs are not secured by Demo Auth.
            </p>
          )}
          <div className="auth-card-actions">
            {isAuthenticated ? (
              <Link to="/students" className="btn btn-primary btn--sm">
                Go to Students
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn--sm">
                Sign In
              </Link>
            )}
          </div>
        </aside>
      </section>

      {/* Live API KPIs */}
      <section className="section-block" aria-label="Live summary metrics">
        <div className="section-header section-header--inline">
          <div>
            <h2 className="section-title">System Overview</h2>
            <p className="section-subtitle">
              Live totals retrieved through <code>{API_BASE_URL}</code>. Metrics display{' '}
              <strong>Unavailable</strong> honestly if a service cannot be reached.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn--sm" onClick={handleRefreshAll}>
            Refresh All
          </button>
        </div>

        <div className="summary-grid summary-grid--four">
          <article className="summary-card">
            <p className="summary-label">Total Students</p>
            <p className="summary-value" data-testid="home-student-count">
              {studentsLoading ? '…' : studentsError ? 'Unavailable' : totalStudentCount}
            </p>
            <p className="summary-detail">studentdb.students</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Total Courses</p>
            <p className="summary-value" data-testid="home-course-count">
              {coursesLoading ? '…' : coursesError ? 'Unavailable' : totalCourseCount}
            </p>
            <p className="summary-detail">coursedb.courses</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Marks Records</p>
            <p className="summary-value" data-testid="home-marks-count">
              {marksState.loading ? '…' : marksState.error ? 'Unavailable' : marksState.count}
            </p>
            <p className="summary-detail">marksdb.marks</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Departments</p>
            <p className="summary-value" data-testid="home-dept-count">
              {studentsLoading ? '…' : studentsError ? 'Unavailable' : departmentCount}
            </p>
            <p className="summary-detail">Distinct assigned values</p>
          </article>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="section-block" aria-label="Quick actions">
        <div className="section-header">
          <div>
            <h2 className="section-title">Quick Actions</h2>
            <p className="section-subtitle">
              Jump directly to core EduManage workflows.
            </p>
          </div>
        </div>
        <div className="edu-quick-grid">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.to} to={action.to} className="edu-quick-card">
              <h3 className="edu-quick-title">{action.title}</h3>
              <p className="edu-quick-desc">{action.description}</p>
              <span className={`edu-quick-cta ${action.accent ? 'edu-quick-cta--accent' : ''}`}>
                {action.cta} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Backend Connectivity */}
      <section className="section-block" aria-label="Backend connectivity status">
        <div className="panel-card">
          <h2 className="panel-title">Microservice Connectivity</h2>
          <p className="panel-subtitle">
            All requests route through the Spring Cloud API Gateway and Eureka service discovery.
            A recent-registrations timeline is intentionally omitted because the backend{' '}
            <code>Student</code> schema does not expose creation timestamps.
          </p>
          <div className="service-status-grid">
            <div className="service-status-item">
              <div>
                <p className="service-name">Student Service</p>
                <p className="service-route">GET /api/students</p>
              </div>
              <span className={`status-pill ${studentStatus.cls}`} data-testid="status-student">
                {studentStatus.label}
              </span>
            </div>
            <div className="service-status-item">
              <div>
                <p className="service-name">Course Service</p>
                <p className="service-route">GET /api/courses</p>
              </div>
              <span className={`status-pill ${courseStatus.cls}`} data-testid="status-course">
                {courseStatus.label}
              </span>
            </div>
            <div className="service-status-item">
              <div>
                <p className="service-name">Marks Service</p>
                <p className="service-route">GET /api/marks</p>
              </div>
              <span className={`status-pill ${marksStatus.cls}`} data-testid="status-marks">
                {marksStatus.label}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
