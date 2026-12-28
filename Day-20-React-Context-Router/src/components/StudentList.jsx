import StudentCard from './StudentCard.jsx'

function StudentList({ students, onClearSearch, hasActiveFilter, sectionRef }) {
  return (
    <section
      ref={sectionRef}
      id="students"
      className="directory-section"
      aria-labelledby="directory-heading"
    >
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Day-16 Preserved — Props &amp; Scroll Target</p>
          <h2 id="directory-heading" className="section-title">
            Student Directory
          </h2>
          <p className="section-subtitle">
            Each <code>StudentCard</code> receives individual read-only props (
            <code>studentId</code>, <code>studentName</code>, <code>department</code>,{' '}
            <code>email</code>, <code>marks</code>) with stable keys.
          </p>
        </div>
        <span className="featured-pill">
          {students.length} {students.length === 1 ? 'Result' : 'Results'}
        </span>
      </div>

      {students.length === 0 ? (
        <div className="empty-state" role="status">
          <h3 className="empty-state-title">No matching students found</h3>
          <p className="empty-state-text">
            Try a different student name, student ID, or department filter to view records.
          </p>
          {hasActiveFilter && (
            <button type="button" className="btn btn-primary" onClick={onClearSearch}>
              Reset Search &amp; Filter
            </button>
          )}
        </div>
      ) : (
        <div className="student-grid">
          {students.map((student) => (
            <StudentCard
              key={student.studentId}
              studentId={student.studentId}
              studentName={student.studentName}
              department={student.department}
              email={student.email}
              marks={student.marks}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default StudentList
