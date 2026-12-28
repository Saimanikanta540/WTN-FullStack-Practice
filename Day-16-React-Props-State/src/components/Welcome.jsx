function Welcome({ sampleStudent }) {
  const practiceModule = 'React Props, State & Interactive UI'

  return (
    <section id="welcome" className="welcome-section" aria-labelledby="welcome-heading">
      <div className="welcome-card">
        <div className="welcome-content">
          <p className="section-eyebrow">{practiceModule}</p>
          <h1 id="welcome-heading" className="welcome-title">
            Welcome to Student Management System
          </h1>
          <p className="welcome-description">
            Extending the Day-15 React dashboard with individual destructured props, local{' '}
            <code>useState</code> hooks, functional updates, controlled inputs, real-time marks
            calculation, and lifted search and department filtering.
          </p>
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
