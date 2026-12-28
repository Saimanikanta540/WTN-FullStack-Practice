import { useState } from 'react'
import withLogger from '../hoc/withLogger.jsx'
import StudentList from './StudentList.jsx'
import CourseList from './CourseList.jsx'
import LoggerPanel from './LoggerPanel.jsx'

// Create wrapped components at module scope (NEVER inside a render function)
// so React preserves component identity and avoids unintended remounts.
const LoggedStudentList = withLogger(StudentList, {
  getMeta: (props) => ({
    recordCount: Array.isArray(props.students) ? props.students.length : 0,
    department: props.selectedDepartment || 'All Departments',
    filterActive: Boolean(props.hasActiveFilter),
  }),
})

const LoggedCourseList = withLogger(CourseList, {
  getMeta: (props) => ({
    recordCount: Array.isArray(props.courses) ? props.courses.length : 0,
    department: props.selectedDepartment || 'All Departments',
  }),
})

function HocDemo({
  students,
  allStudentsCount,
  studentDepartments,
  selectedStudentDept,
  onStudentDeptChange,
  hasStudentFilter,
  onClearStudentFilter,
  studentListRef,
  courses,
}) {
  // Independent StudentList HOC mount controls
  const [studentMounted, setStudentMounted] = useState(true)
  const [studentMountKey, setStudentMountKey] = useState(1)

  // Independent CourseList HOC mount & filter controls
  const [courseMounted, setCourseMounted] = useState(true)
  const [courseMountKey, setCourseMountKey] = useState(1)
  const [selectedCourseDept, setSelectedCourseDept] = useState('All Departments')

  const courseDepartments = [
    'All Departments',
    ...new Set(courses.map((course) => course.department)),
  ]

  const filteredCourses =
    selectedCourseDept === 'All Departments'
      ? courses
      : courses.filter((course) => course.department === selectedCourseDept)

  const handleRemountStudents = () => {
    setStudentMounted(true)
    setStudentMountKey((prev) => prev + 1)
  }

  const handleRemountCourses = () => {
    setCourseMounted(true)
    setCourseMountKey((prev) => prev + 1)
  }

  return (
    <div className="hoc-demo-stack" id="hoc-demo">
      {/* Control Cards */}
      <div className="hoc-controls-grid">
        {/* LoggedStudentList Controls */}
        <article className="panel-card hoc-control-card" data-testid="hoc-student-controls">
          <div className="hoc-control-head">
            <div>
              <span className="demo-tag">HOC Wrapped</span>
              <h3 className="demo-card-title">LoggedStudentList</h3>
              <p className="hoc-display-name">
                displayName: <code>{LoggedStudentList.displayName}</code>
              </p>
            </div>
            <span
              className={`status-pill ${studentMounted ? 'status-active' : 'status-unmounted'}`}
              data-testid="hoc-student-status"
            >
              {studentMounted ? 'Mounted' : 'Unmounted'}
            </span>
          </div>

          <div className="hoc-meta-bar">
            <span>
              Records: <strong data-testid="hoc-student-count">{students.length}</strong> /{' '}
              {allStudentsCount}
            </span>
            <span>
              Filter: <strong>{selectedStudentDept}</strong>
            </span>
          </div>

          <div className="hoc-control-actions">
            <button
              type="button"
              className="btn btn-primary btn--sm"
              onClick={() => setStudentMounted(true)}
              disabled={studentMounted}
            >
              Mount Students
            </button>
            <button
              type="button"
              className="btn btn-outline btn--sm"
              onClick={() => setStudentMounted(false)}
              disabled={!studentMounted}
            >
              Unmount Students
            </button>
            <button
              type="button"
              className="btn btn-secondary btn--sm"
              onClick={handleRemountStudents}
            >
              Remount Students
            </button>
          </div>

          <div className="field-group">
            <label htmlFor="hoc-student-dept">Update StudentList Prop (Department)</label>
            <select
              id="hoc-student-dept"
              value={selectedStudentDept}
              onChange={(event) => onStudentDeptChange(event.target.value)}
            >
              {studentDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </article>

        {/* LoggedCourseList Controls */}
        <article className="panel-card hoc-control-card" data-testid="hoc-course-controls">
          <div className="hoc-control-head">
            <div>
              <span className="demo-tag demo-tag--accent">HOC Wrapped</span>
              <h3 className="demo-card-title">LoggedCourseList</h3>
              <p className="hoc-display-name">
                displayName: <code>{LoggedCourseList.displayName}</code>
              </p>
            </div>
            <span
              className={`status-pill ${courseMounted ? 'status-active' : 'status-unmounted'}`}
              data-testid="hoc-course-status"
            >
              {courseMounted ? 'Mounted' : 'Unmounted'}
            </span>
          </div>

          <div className="hoc-meta-bar">
            <span>
              Records: <strong data-testid="hoc-course-count">{filteredCourses.length}</strong> /{' '}
              {courses.length}
            </span>
            <span>
              Filter: <strong>{selectedCourseDept}</strong>
            </span>
          </div>

          <div className="hoc-control-actions">
            <button
              type="button"
              className="btn btn-primary btn--sm"
              onClick={() => setCourseMounted(true)}
              disabled={courseMounted}
            >
              Mount Courses
            </button>
            <button
              type="button"
              className="btn btn-outline btn--sm"
              onClick={() => setCourseMounted(false)}
              disabled={!courseMounted}
            >
              Unmount Courses
            </button>
            <button
              type="button"
              className="btn btn-secondary btn--sm"
              onClick={handleRemountCourses}
            >
              Remount Courses
            </button>
          </div>

          <div className="field-group">
            <label htmlFor="hoc-course-dept">Update CourseList Prop (Department)</label>
            <select
              id="hoc-course-dept"
              value={selectedCourseDept}
              onChange={(event) => setSelectedCourseDept(event.target.value)}
            >
              {courseDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </article>
      </div>

      {/* Live Wrapped Directories */}
      <div className="hoc-lists-stack">
        <div id="hoc-student-list-slot">
          {studentMounted ? (
            <LoggedStudentList
              key={`logged-students-${studentMountKey}`}
              students={students}
              selectedDepartment={selectedStudentDept}
              hasActiveFilter={hasStudentFilter}
              onClearSearch={onClearStudentFilter}
              sectionRef={studentListRef}
            />
          ) : (
            <div className="unmounted-placeholder" data-testid="hoc-student-unmounted">
              <strong>LoggedStudentList</strong> is currently unmounted. Check the Component Logger
              Dashboard below to verify the real <code>UNMOUNT</code> event emitted by{' '}
              <code>withLogger</code>.
            </div>
          )}
        </div>

        <div id="hoc-course-list-slot">
          {courseMounted ? (
            <LoggedCourseList
              key={`logged-courses-${courseMountKey}`}
              courses={filteredCourses}
              selectedDepartment={selectedCourseDept}
              hasActiveFilter={selectedCourseDept !== 'All Departments'}
              onClearFilter={() => setSelectedCourseDept('All Departments')}
            />
          ) : (
            <div className="unmounted-placeholder" data-testid="hoc-course-unmounted">
              <strong>LoggedCourseList</strong> is currently unmounted. Check the Component Logger
              Dashboard below to verify the real <code>UNMOUNT</code> event emitted by{' '}
              <code>withLogger</code>.
            </div>
          )}
        </div>
      </div>

      {/* Shared Logger Panel */}
      <LoggerPanel />
    </div>
  )
}

export default HocDemo
