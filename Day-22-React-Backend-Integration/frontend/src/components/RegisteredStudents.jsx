import { Link } from 'react-router-dom'

function RegisteredStudents({ records }) {
  return (
    <section
      id="registered-students"
      className="registered-section"
      aria-labelledby="registered-heading"
    >
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Shared Registration State</p>
          <h3 id="registered-heading" className="subsection-title">
            Registered Students List
          </h3>
          <p className="section-subtitle">
            Registrations from both Controlled and Uncontrolled forms appear here immediately and
            persist across route changes. Stored in memory only (cleared on full page refresh).
          </p>
        </div>
        <span className="count-pill" data-testid="registered-count">
          {records.length} {records.length === 1 ? 'Registration' : 'Registrations'}
        </span>
      </div>

      {records.length === 0 ? (
        <div className="empty-state" role="status" data-testid="registered-empty">
          <h4 className="empty-state-title">No students registered yet</h4>
          <p className="empty-state-text">
            Use the Controlled or Uncontrolled registration form to add a fictional student.
          </p>
        </div>
      ) : (
        <div className="registered-grid" data-testid="registered-list">
          {records.map((student) => (
            <article
              key={student.id}
              className="registered-card"
              data-roll-number={student.rollNumber}
            >
              <div className="registered-card-top">
                <div>
                  <h4 className="registered-name">{student.studentName}</h4>
                  <p className="registered-roll">Roll No: {student.rollNumber}</p>
                </div>
                <span
                  className={`mode-badge ${student.formType === 'Controlled Form' ? 'mode-badge--controlled' : 'mode-badge--uncontrolled'}`}
                >
                  {student.formType}
                </span>
              </div>

              <dl className="registered-meta">
                <div>
                  <dt>Email</dt>
                  <dd>{student.email}</dd>
                </div>
                <div>
                  <dt>Department</dt>
                  <dd>{student.department}</dd>
                </div>
                <div>
                  <dt>Gender</dt>
                  <dd>{student.gender}</dd>
                </div>
                <div>
                  <dt>Marks</dt>
                  <dd className="text-muted">Not Assigned</dd>
                </div>
                <div>
                  <dt>Registered At</dt>
                  <dd>{student.registeredAt}</dd>
                </div>
              </dl>

              <div className="student-card-footer">
                <Link to={`/students/${student.rollNumber}`} className="card-profile-link">
                  View Profile &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default RegisteredStudents
