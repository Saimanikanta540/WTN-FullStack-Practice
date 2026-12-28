import { students } from '../data/students.js'

function Welcome() {
  const practiceModule = 'Introduction to React, JSX & Components'
  const sampleStudent = students[0]

  const totalStudents = students.length
  const totalDepartments = new Set(students.map((student) => student.department)).size
  const totalMarks = students.reduce((sum, student) => sum + student.marks, 0)
  const averageMarks = (totalMarks / totalStudents).toFixed(1)

  const summaryItems = [
    {
      id: 'total-students',
      label: 'Total Students',
      value: totalStudents,
      detail: 'Enrolled sample records',
    },
    {
      id: 'total-departments',
      label: 'Total Departments',
      value: totalDepartments,
      detail: 'Distinct academic branches',
    },
    {
      id: 'average-marks',
      label: 'Average Marks',
      value: averageMarks,
      detail: 'Out of 100 across all students',
    },
  ]

  return (
    <section id="welcome" className="welcome-section" aria-labelledby="welcome-heading">
      <div className="welcome-card">
        <div className="welcome-content">
          <p className="section-eyebrow">{practiceModule}</p>
          <h1 id="welcome-heading" className="welcome-title">
            Welcome to Student Management System
          </h1>
          <p className="welcome-description">
            A structured frontend dashboard built with React functional components, JSX
            expressions, and reusable cards to organize student records clearly across desktop,
            tablet, and mobile screens.
          </p>
        </div>

        <aside className="sample-student-panel" aria-label="Sample student snapshot">
          <p className="sample-label">Sample Student Record</p>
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

      <div className="summary-grid" aria-label="Dashboard summary">
        {summaryItems.map((item) => (
          <article key={item.id} className="summary-card">
            <p className="summary-label">{item.label}</p>
            <p className="summary-value">{item.value}</p>
            <p className="summary-detail">{item.detail}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Welcome
