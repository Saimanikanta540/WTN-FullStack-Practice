import { useState } from 'react'
import useCourses from '../hooks/useCourses.js'
import SearchProvider from '../components/render-props/SearchProvider.jsx'
import CourseList from '../components/CourseList.jsx'

const ALL_DEPARTMENTS = 'All Departments'

function matchCourse(course, query) {
  return (
    course.courseCode.toLowerCase().includes(query) ||
    course.courseName.toLowerCase().includes(query) ||
    course.department.toLowerCase().includes(query)
  )
}

function CoursesPage() {
  const { courses, departments, totalCourses, totalCredits } = useCourses()
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS)

  const departmentOptions = [ALL_DEPARTMENTS, ...departments]
  const deptFilteredCourses =
    selectedDepartment === ALL_DEPARTMENTS
      ? courses
      : courses.filter((course) => course.department === selectedDepartment)

  return (
    <div className="page-stack" data-testid="courses-page">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Public Route — /courses</p>
          <h1 className="page-title">Course Catalog</h1>
          <p className="section-subtitle">
            Five fictional courses provided through <code>CourseContext</code> with reusable{' '}
            <code>SearchProvider</code> filtering and department selection.
          </p>
        </div>
        <span className="count-pill">
          {totalCourses} Courses • {totalCredits} Credits
        </span>
      </div>

      <SearchProvider
        items={deptFilteredCourses}
        matchFn={matchCourse}
        render={({ searchQuery, setSearchQuery, filteredItems, clearSearch }) => {
          const hasFilter =
            searchQuery !== '' || selectedDepartment !== ALL_DEPARTMENTS

          const handleClearAll = () => {
            clearSearch()
            setSelectedDepartment(ALL_DEPARTMENTS)
          }

          return (
            <div className="page-stack">
              <div className="panel-card search-bar-card">
                <div className="search-controls">
                  <div className="field-group search-input-group">
                    <label htmlFor="courses-search-input">Search Courses</label>
                    <input
                      id="courses-search-input"
                      type="search"
                      placeholder="Search by code (e.g. CS101), name, or department..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                    />
                  </div>
                  <div className="field-group department-select-group">
                    <label htmlFor="courses-dept-filter">Department</label>
                    <select
                      id="courses-dept-filter"
                      value={selectedDepartment}
                      onChange={(event) => setSelectedDepartment(event.target.value)}
                    >
                      {departmentOptions.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="search-action-group">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={handleClearAll}
                      disabled={!hasFilter}
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>

              <CourseList
                courses={filteredItems}
                hasActiveFilter={hasFilter}
                onClearFilter={handleClearAll}
              />
            </div>
          )
        }}
      />
    </div>
  )
}

export default CoursesPage
