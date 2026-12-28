import { useState } from 'react'
import useCourses from '../hooks/useCourses.js'
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'

function CoursesPage() {
  const { courses, loading, error, refreshCourses } = useCourses()
  const [search, setSearch] = useState('')

  const trimmed = search.trim().toLowerCase()
  const filtered = trimmed
    ? courses.filter(
        (course) =>
          (course.courseName || '').toLowerCase().includes(trimmed) ||
          (course.courseCode || '').toLowerCase().includes(trimmed) ||
          (course.description || '').toLowerCase().includes(trimmed),
      )
    : courses

  return (
    <div className="page-stack" data-testid="courses-page">
      <div className="section-header section-header--inline">
        <div>
          <p className="section-eyebrow">Course Service — coursedb.courses</p>
          <h1 className="page-title">Courses Catalog</h1>
          <p className="section-subtitle">
            Read-only integration with <code>GET /api/courses</code> through the Spring Cloud API
            Gateway. No fake fallback courses are inserted when the database is empty.
          </p>
        </div>
        <button type="button" className="btn btn-outline btn--sm" onClick={refreshCourses}>
          Refresh Courses
        </button>
      </div>

      {courses.length > 0 && (
        <section className="panel-card">
          <div className="form-field">
            <label htmlFor="course-filter" className="form-label">
              Filter loaded courses (client-side)
            </label>
            <input
              id="course-filter"
              type="search"
              className="form-input"
              placeholder="Search by course name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>
      )}

      {loading && <LoadingSkeleton count={3} />}

      {!loading && error && (
        <ErrorMessage
          title="Could not load courses"
          message={error.message}
          onRetry={refreshCourses}
          testId="courses-error"
        />
      )}

      {!loading && !error && courses.length === 0 && (
        <EmptyState
          title="No Courses Recorded"
          description="The Course Service responded successfully, but coursedb.courses currently has 0 records. No fictional fallback courses are displayed."
          testId="courses-empty-state"
        />
      )}

      {!loading && !error && courses.length > 0 && filtered.length === 0 && (
        <EmptyState
          title="No Matching Courses"
          description="No courses matched your filter text."
          actionLabel="Clear Filter"
          onAction={() => setSearch('')}
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="student-grid" data-testid="courses-grid">
          {filtered.map((course) => (
            <article key={course.courseId} className="student-card">
              <div className="student-card-header">
                <div>
                  <h2 className="student-name">{course.courseName}</h2>
                  <p className="student-id">Course ID: {course.courseId}</p>
                </div>
                <span className="department-badge">{course.courseCode}</span>
              </div>
              <p className="course-description">
                {course.description || 'No description provided.'}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default CoursesPage
