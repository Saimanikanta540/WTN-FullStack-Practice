import { useRef, useState } from 'react'
import { students } from './data/students.js'
import Header from './components/Header.jsx'
import Welcome from './components/Welcome.jsx'
import DashboardSummary from './components/DashboardSummary.jsx'
import ControlledRegistrationForm from './components/forms/ControlledRegistrationForm.jsx'
import UncontrolledRegistrationForm from './components/forms/UncontrolledRegistrationForm.jsx'
import SubmittedStudentDetails from './components/SubmittedStudentDetails.jsx'
import RegisteredStudents from './components/RegisteredStudents.jsx'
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
  // Existing Day-16/17 search state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS)

  // Day-18 registration state (in-memory only; cleared on page refresh)
  const [formMode, setFormMode] = useState('controlled')
  const [registeredStudents, setRegisteredStudents] = useState([])
  const [latestRegistration, setLatestRegistration] = useState(null)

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

  // Duplicate check spans both original sample student emails and all newly registered students
  const existingDuplicateRecords = [
    ...students.map((student) => ({ email: student.email })),
    ...registeredStudents,
  ]

  const totalCombinedStudents = students.length + registeredStudents.length

  const handleRegisterStudent = (sanitizedData, formType) => {
    const newRecord = {
      id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...sanitizedData,
      formType,
      registeredAt: new Date().toLocaleString(),
    }

    setRegisteredStudents((prev) => [newRecord, ...prev])
    setLatestRegistration(newRecord)
  }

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

          {/* Day-18 Dedicated Student Registration Section */}
          <section
            id="registration"
            className="interactive-section registration-section"
            aria-labelledby="registration-heading"
          >
            <div className="section-header">
              <div>
                <p className="section-eyebrow">Exercises 1–5 — Composable React Forms</p>
                <h2 id="registration-heading" className="section-title">
                  Student Registration Dashboard
                </h2>
                <p className="section-subtitle">
                  Reusable form fields shared across Controlled (<code>useState</code>) and
                  Uncontrolled (<code>useRef</code> + <code>FormData</code>) implementations with
                  plain JavaScript validation.
                </p>
              </div>
              <span className="featured-pill">In-Memory Storage</span>
            </div>

            {/* Registration Summary Cards */}
            <div
              className="summary-grid"
              id="registration-summary"
              aria-label="Registration summary counts"
            >
              <article className="summary-card">
                <p className="summary-label">Original Sample Students</p>
                <p className="summary-value" data-testid="summary-original">
                  {students.length}
                </p>
                <p className="summary-detail">Unchanged Day-15 sample records</p>
              </article>
              <article className="summary-card">
                <p className="summary-label">Newly Registered Students</p>
                <p className="summary-value" data-testid="summary-registered">
                  {registeredStudents.length}
                </p>
                <p className="summary-detail">Added via Day-18 forms (no marks assigned)</p>
              </article>
              <article className="summary-card">
                <p className="summary-label">Total Students</p>
                <p className="summary-value" data-testid="summary-total">
                  {totalCombinedStudents}
                </p>
                <p className="summary-detail">Sample + newly registered combined</p>
              </article>
            </div>

            {/* Segmented Mode Switcher + Active Form */}
            <div className="panel-card registration-card">
              <div className="mode-switcher-header">
                <div className="segmented-tabs" role="tablist" aria-label="Registration form mode">
                  <button
                    type="button"
                    role="tab"
                    id="tab-controlled"
                    aria-selected={formMode === 'controlled'}
                    aria-controls="form-tabpanel"
                    className={`tab-btn ${formMode === 'controlled' ? 'tab-btn--active' : ''}`}
                    onClick={() => setFormMode('controlled')}
                  >
                    Controlled Form
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="tab-uncontrolled"
                    aria-selected={formMode === 'uncontrolled'}
                    aria-controls="form-tabpanel"
                    className={`tab-btn ${formMode === 'uncontrolled' ? 'tab-btn--active' : ''}`}
                    onClick={() => setFormMode('uncontrolled')}
                  >
                    Uncontrolled Form
                  </button>
                </div>

                <p className="mode-description">
                  {formMode === 'controlled' ? (
                    <>
                      <strong>Controlled Mode:</strong> Every input value is driven by{' '}
                      <code>useState</code> and updated on every <code>onChange</code> event.
                    </>
                  ) : (
                    <>
                      <strong>Uncontrolled Mode:</strong> The DOM stores input values via{' '}
                      <code>defaultValue</code>; submission reads them with{' '}
                      <code>new FormData(formRef.current)</code>.
                    </>
                  )}
                </p>
              </div>

              <div
                id="form-tabpanel"
                role="tabpanel"
                aria-labelledby={formMode === 'controlled' ? 'tab-controlled' : 'tab-uncontrolled'}
              >
                {formMode === 'controlled' ? (
                  <ControlledRegistrationForm
                    existingRecords={existingDuplicateRecords}
                    onRegisterStudent={handleRegisterStudent}
                  />
                ) : (
                  <UncontrolledRegistrationForm
                    existingRecords={existingDuplicateRecords}
                    onRegisterStudent={handleRegisterStudent}
                  />
                )}
              </div>
            </div>

            <SubmittedStudentDetails student={latestRegistration} />
            <RegisteredStudents records={registeredStudents} />
          </section>

          {/* Preserved Day-15 through Day-17 Sections */}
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
