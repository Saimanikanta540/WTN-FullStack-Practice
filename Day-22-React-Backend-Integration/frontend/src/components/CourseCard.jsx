function CourseCard({ courseId, courseCode, courseName, department, credits }) {
  return (
    <article className="course-card" data-course-id={courseId}>
      <div className="course-card-header">
        <span className="course-code-badge">{courseCode}</span>
        <span className="department-badge">{department}</span>
      </div>
      <h4 className="course-name">{courseName}</h4>
      <div className="course-card-footer">
        <span className="course-meta-item">ID: {courseId}</span>
        <span className="credits-pill">
          {credits} {credits === 1 ? 'Credit' : 'Credits'}
        </span>
      </div>
    </article>
  )
}

export default CourseCard
