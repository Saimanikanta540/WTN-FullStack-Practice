function Welcome({ sampleStudent, onScrollToStudents, onFocusSearch }) {
  const practiceModule = 'Higher Order Components & Render Props'

  return (
    <section id="welcome" className="welcome-section" aria-labelledby="welcome-heading">
      <div className="welcome-card">
        <div className="welcome-content">
          <p className="section-eyebrow">{practiceModule}</p>
          <h1 id="welcome-heading" className="welcome-title">
            Welcome to Student Management System
          </h1>
          <p className="welcome-description">
            Extending the Day-18 dashboard with the reusable <code>withLogger</code> Higher Order
            Component wrapping <code>StudentList</code> and <code>CourseList</code>, a shared
            external event logger, <code>CounterProvider</code> and <code>SearchProvider</code>{' '}
            Render Props demos, and a side-by-side pattern comparison.
          </p>
          <div className="quick-actions" role="group" aria-label="Quick navigation actions">
            <button type="button" className="btn btn-primary" onClick={onScrollToStudents}>
              Scroll to Student List
            </button>
            <button type="button" className="btn btn-secondary" onClick={onFocusSearch}>
              Focus Search Input
            </button>
          </div>
        </div>

        <aside className="sample-student-panel" aria-label="Sample student snapshot">
          <p className="sample-label">Sample Student (Via Props)</p>
          <h2 className="sample-name">{sampleStudent.studentName}</h2>
          <dl className="sample-meta">
            <div>
              <dt>Student ID</dt>
              <dd>{sampleStudent.studentId}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{sampleStudent.department}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{sampleStudent.email}</dd>
            </div>
            <div>
              <dt>Marks</dt>
              <dd>{sampleStudent.marks} / 100</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  )
}

export default Welcome
