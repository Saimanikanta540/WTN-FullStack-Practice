function SubmittedStudentDetails({ student }) {
  if (!student) {
    return null
  }

  return (
    <article
      className="panel-card submitted-details-card"
      data-testid="submitted-student-details"
      aria-labelledby="submitted-details-heading"
    >
      <div className="submitted-details-head">
        <div>
          <p className="section-eyebrow">Latest Successful Registration</p>
          <h3 id="submitted-details-heading" className="demo-card-title">
            Submitted Student Details
          </h3>
        </div>
        <span
          className={`mode-badge ${student.formType === 'Controlled Form' ? 'mode-badge--controlled' : 'mode-badge--uncontrolled'}`}
        >
          {student.formType}
        </span>
      </div>

      <dl className="submitted-details-grid">
        <div className="details-item">
          <dt>Student Name</dt>
          <dd>{student.studentName}</dd>
        </div>
        <div className="details-item">
          <dt>Roll Number</dt>
          <dd>{student.rollNumber}</dd>
        </div>
        <div className="details-item">
          <dt>Email Address</dt>
          <dd>{student.email}</dd>
        </div>
        <div className="details-item">
          <dt>Department</dt>
          <dd>{student.department}</dd>
        </div>
        <div className="details-item">
          <dt>Gender</dt>
          <dd>{student.gender}</dd>
        </div>
        <div className="details-item">
          <dt>Registered At</dt>
          <dd>{student.registeredAt}</dd>
        </div>
      </dl>
    </article>
  )
}

export default SubmittedStudentDetails
