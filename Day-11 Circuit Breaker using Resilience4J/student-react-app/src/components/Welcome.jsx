function Welcome({ student }) {
  return (
    <section className="welcome-card" aria-label="Student Information">
      <div className="welcome-header">
        <span className="badge">React Lab 1</span>
        <h1>Welcome, {student.name}!</h1>
        <p className="subtitle">Student Information Card</p>
      </div>

      <dl className="student-details">
        <div className="detail-row">
          <dt>Full Name</dt>
          <dd>{student.name}</dd>
        </div>
        <div className="detail-row">
          <dt>Roll Number</dt>
          <dd>{student.rollNumber}</dd>
        </div>
        <div className="detail-row">
          <dt>Course / Program</dt>
          <dd>{student.course}</dd>
        </div>
        <div className="detail-row">
          <dt>Department</dt>
          <dd>{student.department}</dd>
        </div>
        <div className="detail-row">
          <dt>Semester</dt>
          <dd>{student.semester}</dd>
        </div>
        <div className="detail-row">
          <dt>College / University</dt>
          <dd>{student.college}</dd>
        </div>
        <div className="detail-row">
          <dt>Email</dt>
          <dd>{student.email}</dd>
        </div>
      </dl>

      <p className="hint">
        Update the <code>studentInfo</code> object in <code>src/App.jsx</code>{' '}
        with your own details.
      </p>
    </section>
  )
}

export default Welcome
