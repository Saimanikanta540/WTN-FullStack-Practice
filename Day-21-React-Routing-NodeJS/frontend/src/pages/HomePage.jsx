import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import useStudents from '../hooks/useStudents.js'
import useCourses from '../hooks/useCourses.js'

function HomePage() {
  const { user, isAuthenticated } = useAuth()
  const {
    originalStudentCount,
    registeredStudentCount,
    totalStudentCount,
    allDepartmentsCount,
  } = useStudents()
  const { totalCourses, totalCredits } = useCourses()

  return (
    <div className="page-stack" data-testid="home-page">
      <section className="hero-banner" aria-labelledby="home-heading">
        <div className="hero-content">
          <p className="section-eyebrow">Day 21 — Nested Routing &amp; Node.js</p>
          <h1 id="home-heading" className="hero-title">
            Welcome to the Student Management Portal
          </h1>
          <p className="hero-description">
            Explore shared student and course data managed through the React Context API, navigate
            seamlessly across dedicated pages with React Router, and test frontend protected routes
            using the simulated demo student sign-in.
          </p>
          <div className="quick-actions">
            <Link to="/students" className="btn btn-primary" data-testid="home-students-btn">
              Open Student Dashboard
            </Link>
            <Link to="/courses" className="btn btn-secondary" data-testid="home-courses-btn">
              Explore Courses
            </Link>
            <Link to="/learning-lab" className="btn btn-outline">
              Learning Lab
            </Link>
            <Link to="/node-lab" className="btn btn-outline">
              Node.js Lab
            </Link>
            <Link to="/about" className="btn btn-outline">
              About Portal
            </Link>
          </div>
        </div>

        <aside className="auth-status-card" aria-label="Authentication status">
          <p className="sample-label">Authentication Status</p>
          <div className="auth-status-row">
            <span
              className={`status-pill ${isAuthenticated ? 'status-active' : 'status-unmounted'}`}
              data-testid="home-auth-status"
            >
              {isAuthenticated ? 'Authenticated' : 'Guest Mode'}
            </span>
          </div>
          {isAuthenticated ? (
            <p className="auth-card-text">
              Signed in as <strong>{user.name}</strong> ({user.email}). You can access the
              protected Student Dashboard.
            </p>
          ) : (
            <p className="auth-card-text">
              Browsing as a guest. Public pages are open; signing in unlocks the protected{' '}
              <code>/students</code> dashboard.
            </p>
          )}
          <div className="auth-card-action">
            {isAuthenticated ? (
              <Link to="/students" className="btn btn-primary btn--sm">
                Go to Students
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn--sm">
                Sign In (Demo)
              </Link>
            )}
          </div>
        </aside>
      </section>

      <section aria-label="Portal summary statistics">
        <div className="summary-grid summary-grid--four">
          <article className="summary-card">
            <p className="summary-label">Total Students</p>
            <p className="summary-value" data-testid="home-total-students">
              {totalStudentCount}
            </p>
            <p className="summary-detail">
              {originalStudentCount} sample + {registeredStudentCount} registered
            </p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Total Courses</p>
            <p className="summary-value" data-testid="home-total-courses">
              {totalCourses}
            </p>
            <p className="summary-detail">{totalCredits} total catalog credits</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Departments</p>
            <p className="summary-value" data-testid="home-total-departments">
              {allDepartmentsCount}
            </p>
            <p className="summary-detail">Active academic branches</p>
          </article>
          <article className="summary-card">
            <p className="summary-label">Session Mode</p>
            <p className="summary-value summary-value--text">
              {isAuthenticated ? 'Signed In' : 'Guest'}
            </p>
            <p className="summary-detail">Demo AuthContext session</p>
          </article>
        </div>
      </section>

      <section className="portal-highlights" aria-labelledby="highlights-heading">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Portal Navigation</p>
            <h2 id="highlights-heading" className="section-title">
              Where to Go Next
            </h2>
          </div>
        </div>
        <div className="highlight-grid">
          <article className="panel-card highlight-card">
            <span className="demo-tag">Protected</span>
            <h3 className="demo-card-title">Student Dashboard</h3>
            <p className="demo-card-desc">
              Search and filter student records, inspect details, and register fictional students
              using Controlled or Uncontrolled forms backed by <code>StudentContext</code>.
            </p>
            <Link to="/students" className="highlight-link">
              Open /students &rarr;
            </Link>
          </article>
          <article className="panel-card highlight-card">
            <span className="demo-tag demo-tag--accent">Public</span>
            <h3 className="demo-card-title">Course Catalog</h3>
            <p className="demo-card-desc">
              Browse all five academic courses from <code>CourseContext</code> with real-time search
              and department filtering.
            </p>
            <Link to="/courses" className="highlight-link">
              Open /courses &rarr;
            </Link>
          </article>
          <article className="panel-card highlight-card">
            <span className="demo-tag">Archive</span>
            <h3 className="demo-card-title">Learning Lab</h3>
            <p className="demo-card-desc">
              Explore Day-16 through Day-19 demonstrations: Counter, Marks Calculator, Events,
              Refs, Lifecycle, HOC Logger, and Render Props.
            </p>
            <Link to="/learning-lab" className="highlight-link">
              Open /learning-lab &rarr;
            </Link>
          </article>
        </div>
      </section>
    </div>
  )
}

export default HomePage
