import { useRef, useState } from 'react'
import useStudents from '../hooks/useStudents.js'
import DashboardSummary from '../components/DashboardSummary.jsx'
import StudentSearch from '../components/StudentSearch.jsx'
import StudentList from '../components/StudentList.jsx'
import StudentDetails from '../components/StudentDetails.jsx'
import ControlledRegistrationForm from '../components/forms/ControlledRegistrationForm.jsx'
import UncontrolledRegistrationForm from '../components/forms/UncontrolledRegistrationForm.jsx'
import SubmittedStudentDetails from '../components/SubmittedStudentDetails.jsx'
import RegisteredStudents from '../components/RegisteredStudents.jsx'

const ALL_DEPARTMENTS = 'All Departments'

function StudentsPage() {
  const {
    sampleStudents,
    registeredStudents,
    latestRegistration,
    registerStudent,
    existingDuplicateRecords,
    departments,
    originalStudentCount,
    registeredStudentCount,
    totalStudentCount,
  } = useStudents()

  // Page-local search & form-mode UI state (kept out of Context intentionally)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState(ALL_DEPARTMENTS)
  const [formMode, setFormMode] = useState('controlled')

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
    <div className="page-stack" data-testid="students-page">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Protected Route — /students</p>
          <h1 className="page-title">Student Dashboard</h1>
          <p className="section-subtitle">
            Shared student records powered by <code>StudentContext</code>. Registrations persist
            across route navigation and clear on full browser refresh.
          </p>
        </div>
        <div className="quick-actions quick-actions--compact">
          <button
            type="button"
            className="btn btn-outline btn--sm"
            onClick={() => studentListRef.current?.scrollIntoView({ behavior: 'smooth' })}
          >
            Scroll to Directory
          </button>
          <button
            type="button"
            className="btn btn-secondary btn--sm"
            onClick={() => {
              searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              searchInputRef.current?.focus({ preventScroll: true })
            }}
          >
            Focus Search
          </button>
        </div>
      </div>

      {/* Registration Summary from StudentContext */}
      <div className="summary-grid" id="registration-summary" aria-label="Student counts">
        <article className="summary-card">
          <p className="summary-label">Original Sample Students</p>
          <p className="summary-value" data-testid="summary-original">
            {originalStudentCount}
          </p>
          <p className="summary-detail">Unchanged Day-15 records</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Newly Registered Students</p>
          <p className="summary-value" data-testid="summary-registered">
            {registeredStudentCount}
          </p>
          <p className="summary-detail">In-memory via StudentContext</p>
        </article>
        <article className="summary-card">
          <p className="summary-label">Total Students</p>
          <p className="summary-value" data-testid="summary-total">
            {totalStudentCount}
          </p>
          <p className="summary-detail">Synced with Home page summary</p>
        </article>
      </div>

      <DashboardSummary students={sampleStudents} />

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

      <StudentDetails student={sampleStudents[0]} />

      {/* Student Registration Section */}
      <section
        id="registration"
        className="interactive-section registration-section"
        aria-labelledby="registration-heading"
      >
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Shared Registration Forms</p>
            <h2 id="registration-heading" className="section-title">
              Register a New Student
            </h2>
            <p className="section-subtitle">
              Both Controlled and Uncontrolled forms dispatch valid submissions directly into{' '}
              <code>StudentContext</code>.
            </p>
          </div>
          <span className="featured-pill">In-Memory Storage</span>
        </div>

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
              {formMode === 'controlled'
                ? 'Controlled Mode: React state drives every field value on change.'
                : 'Uncontrolled Mode: Browser DOM owns values; read via FormData on submit.'}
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
                onRegisterStudent={registerStudent}
              />
            ) : (
              <UncontrolledRegistrationForm
                existingRecords={existingDuplicateRecords}
                onRegisterStudent={registerStudent}
              />
            )}
          </div>
        </div>

        <SubmittedStudentDetails student={latestRegistration} />
        <RegisteredStudents records={registeredStudents} />
      </section>
    </div>
  )
}

export default StudentsPage
