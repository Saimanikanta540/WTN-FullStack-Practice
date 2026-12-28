import { students } from '../data/students.js'
import StudentCard from './StudentCard.jsx'

function StudentList() {
  return (
    <section id="students" className="directory-section" aria-labelledby="directory-heading">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Reusable Card Composition</p>
          <h2 id="directory-heading" className="section-title">
            Student Directory
          </h2>
          <p className="section-subtitle">
            Rendered dynamically using JavaScript array <code>map()</code> with stable student IDs
            as React keys.
          </p>
        </div>
        <span className="count-pill">{students.length} Students</span>
      </div>

      <div className="student-grid">
        {students.map((student) => (
          <StudentCard key={student.studentId} student={student} />
        ))}
      </div>
    </section>
  )
}

export default StudentList
