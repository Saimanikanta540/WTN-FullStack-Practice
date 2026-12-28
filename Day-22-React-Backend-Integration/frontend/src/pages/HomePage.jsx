import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import useStudents from '../hooks/useStudents.js'
import useCourses from '../hooks/useCourses.js'
import { getAllMarks } from '../api/marksApi.js'
import { API_BASE_URL, isAbortError } from '../api/httpClient.js'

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
    items: [],
  })

  const fetchMarks = useCallback(async (signal) => {
    setMarksState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await getAllMarks({ signal })
      setMarksState({
        loading: false,
        error: null,
        items: Array.isArray(data) ? data : [],
      })
    } catch (err) {
      if (isAbortError(err)) {
        return
      }
      setMarksState({ loading: false, error: err, items: [] })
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

  const validMarks = marksState.items.filter(
    (row) => typeof row.marks === 'number' && Number.isFinite(row.marks),
  )
  const averageMarksDisplay = marksState.loading
    ? '…'
    : marksState.error
      ? 'Unavailable'
      : validMarks.length === 0
        ? 'No marks'
        : `${(validMarks.reduce((sum, r) => sum + r.marks, 0) / validMarks.length).toFixed(1)}`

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
      <section className="hero-banner">
        <div className="hero-copy">
          <p className="section-eyebrow">Day 22 — React &amp; Spring Boot Integration</p>
          <h1 className="hero-title">Student Management Portal</h1>
          <p className="hero-subtitle">
            Full-stack React frontend connected through the Spring Cloud API Gateway to
            Eureka-discovered Student, Course, and Marks microservices backed by MySQL and
            Apache Kafka.
          </p>
          <div className="hero-actions">
            <Link to="/students" className="btn btn-primary">
              Open Student Dashboard
            </Link>
            <Link to="/courses" className="btn btn-secondary">
              Explore Courses
            </Link>
            <Link to="/marks" className="btn btn-outline">
              View Marks
            </Link>
            <Link to="/about" className="btn btn-outline">
              Architecture &amp; Docs
            </Link>
          </div>
        </div>

        <aside className="hero-auth-card" aria-label="Authentication status">
          <p className="auth-card-label">Frontend Session (Simulated)</p>
          <div className="auth-card-row">
            <span className={`mode-badge ${isAuthenticated ? 'mode-badge--controlled' : 'mode-badge--neutral'}`}>
              {isAuthenticated ? 'Signed In' : 'Guest Mode'}
            </span>
          </div>
          {isAuthenticated ? (
            <p className="auth-card-text">
              Signed in as <strong>{user.name}</strong> (<code>{user.email}</code>). Protected
              routes under <code>/students/*</code> are unlocked in this browser session.
            </p>
          ) : (
            <p className="auth-card-text">
              Sign in with the demo credentials to access the protected Student Dashboard,
              registration, profile, and edit routes.
            </p>
          )}
          <div className="auth-card-actions">
            {isAuthenticated ? (
              <Link to="/students/register" className="btn btn-primary btn--sm">
                Register Student
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn--sm">
                Go to Login
              </Link>
            )}
          </div>
        </aside>
      </section>

      {/* Live API Metrics */}
      <section className="section-block" aria-label="Live backend metrics">
        <div className="section-header section-header--inline">
          <div>
            <h2 className="section-title">Live System Summary</h2>
            <p className="section-subtitle">
              Calculated from actual REST API responses via <code>{API_BASE_URL}</code>.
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
            <p className="summary-detail">From studentdb.students</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Total Courses</p>
            <p className="summary-value" data-testid="home-course-count">
              {coursesLoading ? '…' : coursesError ? 'Unavailable' : totalCourseCount}
            </p>
            <p className="summary-detail">From coursedb.courses</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Departments</p>
            <p className="summary-value" data-testid="home-dept-count">
              {studentsLoading ? '…' : studentsError ? 'Unavailable' : departmentCount}
            </p>
            <p className="summary-detail">Distinct assigned departments</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Average Marks</p>
            <p className="summary-value" data-testid="home-avg-marks">
              {averageMarksDisplay}
            </p>
            <p className="summary-detail">
              {marksState.error
                ? 'Marks Service unreachable'
                : `${validMarks.length} marks record(s)`}
            </p>
          </article>
        </div>
      </section>

      {/* Backend Connectivity Status */}
      <section className="section-block" aria-label="Backend connectivity status">
        <div className="panel-card">
          <h2 className="panel-title">Microservice Connectivity</h2>
          <p className="panel-subtitle">
            All requests pass through the Spring Cloud API Gateway. Unreachable services report
            honest status instead of falling back to fake data.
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
