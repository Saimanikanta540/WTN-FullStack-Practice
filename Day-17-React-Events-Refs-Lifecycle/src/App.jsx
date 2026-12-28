import { useRef, useState } from 'react'
import { students } from './data/students.js'
import Header from './components/Header.jsx'
import Welcome from './components/Welcome.jsx'
import DashboardSummary from './components/DashboardSummary.jsx'
import EventHandling from './components/EventHandling.jsx'
import RefDemo from './components/RefDemo.jsx'
import LifecycleDashboard from './components/LifecycleDashboard.jsx'
import Counter from './components/Counter.jsx'
import MarksCalculator from './components/MarksCalculator.jsx'
import StudentSearch from './components/StudentSearch.jsx'
import StudentList from './components/StudentList.jsx'
import StudentDetails from './components/StudentDetails.jsx'
import Footer from './components/Footer.jsx'
import './App.css'

const ALL_DEPARTMENTS = 'All Departments'

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS)

  const studentListRef = useRef(null)
  const searchInputRef = useRef(null)

  const departments = [
    ALL_DEPARTMENTS,
    ...new Set(students.map((student) => student.department)),
  ]

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredStudents = students.filter((student) => {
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

  const handleScrollToStudents = () => {
    studentListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleFocusSearch = () => {
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    searchInputRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <div className="container main-stack">
          <Welcome
            sampleStudent={students[0]}
            onScrollToStudents={handleScrollToStudents}
            onFocusSearch={handleFocusSearch}
          />
          <DashboardSummary students={students} />
          <EventHandling />
          <RefDemo />
          <LifecycleDashboard />
          <Counter />
          <MarksCalculator />
          <StudentSearch
            searchQuery={searchQuery}
            selectedDepartment={selectedDepartment}
            departments={departments}
            matchCount={filteredStudents.length}
            totalCount={students.length}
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
          <StudentDetails student={students[0]} />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default App
