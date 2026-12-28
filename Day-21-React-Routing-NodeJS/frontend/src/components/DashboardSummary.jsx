function DashboardSummary({ students }) {
  const totalStudents = students.length
  const totalDepartments = new Set(students.map((student) => student.department)).size
  const totalMarks = students.reduce((sum, student) => sum + student.marks, 0)
  const averageMarks = totalStudents > 0 ? (totalMarks / totalStudents).toFixed(1) : '0.0'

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
    <section id="summary" className="summary-section" aria-label="Dashboard summary">
      <div className="summary-grid">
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

export default DashboardSummary
