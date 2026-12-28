import { useRef, useState } from 'react'
import useStudents from '../../hooks/useStudents.js'
import StudentSearch from '../../components/StudentSearch.jsx'
import StudentList from '../../components/StudentList.jsx'
import RegisteredStudents from '../../components/RegisteredStudents.jsx'

const ALL_DEPARTMENTS = 'All Departments'

function StudentDirectoryPage() {
  const { sampleStudents, registeredStudents, departments } = useStudents()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS)

  const studentListRef = useRef(null)
  const searchInputRef = useRef(null)

  const departmentOptions = [ALL_DEPARTMENTS, ...departments]
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredStudents = sampleStudents.filter((student) => {
    const matchesDepartment =
      selectedDepartment === ALL_DEPARTMENTS || student.department === selectedDepartment
    const matchesQuery =
      normalizedQuery === '' ||
      student.studentName.toLowerCase().includes(normalizedQuery) ||
      String(student.studentId).includes(normalizedQuery) ||
      student.department.toLowerCase().includes(normalizedQuery)
    return matchesDepartment && matchesQuery
  })

  const hasActiveFilter = searchQuery !== '' || selectedDepartment !== ALL_DEPARTMENTS

  const handleClearSearch = () => {
    setSearchQuery('')
    setSelectedDepartment(ALL_DEPARTMENTS)
  }

  return (
    <div className="page-stack" data-testid="student-directory-page">
      <StudentSearch
        searchQuery={searchQuery}
        selectedDepartment={selectedDepartment}
        departments={departmentOptions}
        matchCount={filteredStudents.length}
        totalCount={sampleStudents.length}
        onSearchChange={setSearchQuery}
        onDepartmentChange={setSelectedDepartment}
        onClearSearch={handleClearSearch}
        searchInputRef={searchInputRef}
      />

      <StudentList
        students={filteredStudents}
        onClearSearch={handleClearSearch}
        hasActiveFilter={hasActiveFilter}
        sectionRef={studentListRef}
      />

      {registeredStudents.length > 0 && <RegisteredStudents records={registeredStudents} />}
    </div>
  )
}

export default StudentDirectoryPage
