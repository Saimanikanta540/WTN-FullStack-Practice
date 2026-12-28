import CourseCard from './CourseCard.jsx'

function CourseList({ courses, onClearFilter, hasActiveFilter }) {
  return (
    <section className="course-directory-section" aria-labelledby="course-directory-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Reusable Course Directory</p>
          <h3 id="course-directory-heading" className="subsection-title">
            Course Catalog
          </h3>
          <p className="section-subtitle">
            Enhanced with the same <code>withLogger</code> HOC as <code>StudentList</code> without
            duplicating logging logic.
          </p>
        </div>
        <span className="featured-pill">
          {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}
        </span>
      </div>

      {courses.length === 0 ? (
        <div className="empty-state" role="status">
          <h4 className="empty-state-title">No matching courses found</h4>
          <p className="empty-state-text">
            Adjust the department filter or search query to display courses.
          </p>
          {hasActiveFilter && onClearFilter && (
            <button type="button" className="btn btn-primary" onClick={onClearFilter}>
              Reset Course Filter
            </button>
          )}
        </div>
      ) : (
        <div className="course-grid" data-testid="course-grid">
          {courses.map((course) => (
            <CourseCard
              key={course.courseId}
              courseId={course.courseId}
              courseCode={course.courseCode}
              courseName={course.courseName}
              department={course.department}
              credits={course.credits}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default CourseList
