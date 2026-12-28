import { useMemo, useRef, useState } from 'react'
import { students as sampleStudents } from '../data/students.js'
import { courses as sampleCourses } from '../data/courses.js'
import StudentCard from '../components/StudentCard.jsx'
import Counter from '../components/Counter.jsx'
import MarksCalculator from '../components/MarksCalculator.jsx'
import StudentSearch from '../components/StudentSearch.jsx'
import EventHandling from '../components/EventHandling.jsx'
import RefDemo from '../components/RefDemo.jsx'
import LifecycleDashboard from '../components/LifecycleDashboard.jsx'
import ControlledRegistrationForm from '../components/forms/ControlledRegistrationForm.jsx'
import UncontrolledRegistrationForm from '../components/forms/UncontrolledRegistrationForm.jsx'
import RegisteredStudents from '../components/RegisteredStudents.jsx'
import HocDemo from '../components/HocDemo.jsx'
import RenderPropsDemo from '../components/render-props/RenderPropsDemo.jsx'
import PatternComparison from '../components/PatternComparison.jsx'
import useAuth from '../hooks/useAuth.js'
import useStudents from '../hooks/useStudents.js'
import useCourses from '../hooks/useCourses.js'

const LAB_TABS = [
  { id: 'components', label: 'Components & JSX' },
  { id: 'props-state', label: 'Props & State' },
  { id: 'events-refs', label: 'Events & Refs' },
  { id: 'lifecycle', label: 'Lifecycle' },
  { id: 'forms', label: 'Forms' },
  { id: 'hoc-render', label: 'HOC & Render Props' },
  { id: 'context-router', label: 'Context & Router' },
]

const ALL_DEPARTMENTS = 'All Departments'

function LearningLabPage() {
  const { user, isAuthenticated } = useAuth()
  const { totalStudentCount } = useStudents()
  const { totalCourseCount } = useCourses()

  const [activeTab, setActiveTab] = useState('components')
  const [selectedDept, setSelectedDept] = useState(ALL_DEPARTMENTS)
  const [formMode, setFormMode] = useState('controlled')
  const [labRegistrations, setLabRegistrations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchDept, setSearchDept] = useState(ALL_DEPARTMENTS)
  const studentListRef = useRef(null)
  const labSearchInputRef = useRef(null)

  const departments = useMemo(() => {
    const unique = new Set(sampleStudents.map((s) => s.department).filter(Boolean))
    return Array.from(unique).sort()
  }, [])

  const departmentOptions = [ALL_DEPARTMENTS, ...departments]
  const filteredHocStudents =
    selectedDept === ALL_DEPARTMENTS
      ? sampleStudents
      : sampleStudents.filter((student) => student.department === selectedDept)

  const filteredSearchStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return sampleStudents.filter((s) => {
      const deptOk = searchDept === ALL_DEPARTMENTS || s.department === searchDept
      const qOk =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        String(s.studentId).includes(q) ||
        s.department.toLowerCase().includes(q)
      return deptOk && qOk
    })
  }, [searchQuery, searchDept])

  const handleLabRegister = (sanitized, modeLabel) => {
    const record = {
      id: `lab-${Date.now()}`,
      ...sanitized,
      formType: modeLabel,
      registeredAt: new Date().toLocaleTimeString(),
    }
    setLabRegistrations((prev) => [record, ...prev])
    return record
  }

  return (
    <div className="page-stack" data-testid="learning-lab-page">
      <div className="section-header section-header--inline">
        <div>
          <p className="section-eyebrow">Offline Archive · Days 15–22 Consolidation</p>
          <h1 className="page-title">React Learning Lab</h1>
          <p className="section-subtitle">
            Interactive demonstrations organized by topic. All sample forms and exercises operate
            exclusively in browser memory and never modify MySQL records.
          </p>
        </div>
        <span className="featured-pill">Isolated Sample Data</span>
      </div>

      {/* Topic Tabs */}
      <div className="edu-lab-tabs" role="tablist" aria-label="React concept topics">
        {LAB_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={`edu-lab-tab ${activeTab === tab.id ? 'edu-lab-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            data-testid={`lab-tab-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Panels */}
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="page-stack"
      >
        {activeTab === 'components' && (
          <section className="panel-card" data-testid="lab-panel-components">
            <h2 className="panel-title">Components, JSX &amp; Composition (Day 15)</h2>
            <p className="panel-subtitle">
              Reuses the <code>StudentCard</code> functional component via <code>map()</code> with
              stable React keys (<code>student.studentId</code>) and JSX expressions. Sample data
              below is static and isolated from MySQL.
            </p>
            <div className="student-grid">
              {sampleStudents.map((s) => (
                <StudentCard
                  key={s.studentId}
                  studentId={s.studentId}
                  studentName={s.studentName}
                  department={s.department}
                  email={s.email}
                  marks={s.marks}
                  showActions={false}
                />
              ))}
            </div>
          </section>
        )}

        {activeTab === 'props-state' && (
          <div className="page-stack" data-testid="lab-panel-props-state">
            <Counter />
            <MarksCalculator />
            <StudentSearch
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedDepartment={searchDept}
              onDepartmentChange={setSearchDept}
              departmentOptions={departmentOptions}
              matchCount={filteredSearchStudents.length}
              totalCount={sampleStudents.length}
              onClearSearch={() => {
                setSearchQuery('')
                setSearchDept(ALL_DEPARTMENTS)
              }}
              searchInputRef={labSearchInputRef}
            />
            <section className="panel-card">
              <div className="student-grid">
                {filteredSearchStudents.map((s) => (
                  <StudentCard
                    key={s.studentId}
                    studentId={s.studentId}
                    studentName={s.studentName}
                    department={s.department}
                    email={s.email}
                    marks={s.marks}
                    showActions={false}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'events-refs' && (
          <div className="page-stack" data-testid="lab-panel-events-refs">
            <EventHandling />
            <RefDemo />
          </div>
        )}

        {activeTab === 'lifecycle' && (
          <div className="page-stack" data-testid="lab-panel-lifecycle">
            <LifecycleDashboard />
          </div>
        )}

        {activeTab === 'forms' && (
          <div className="page-stack" data-testid="lab-panel-forms">
            <section className="panel-card">
              <div className="section-header section-header--inline">
                <div>
                  <h2 className="panel-title">Controlled vs Uncontrolled Forms (Day 18 Archive)</h2>
                  <p className="panel-subtitle">
                    Educational registration forms storing submissions in <strong>local memory only</strong>.
                    Includes legacy demo fields (<code>rollNumber</code>, <code>gender</code>) not
                    sent to the Spring Boot backend.
                  </p>
                </div>
                <div className="edu-segmented">
                  <button
                    type="button"
                    className={`btn btn--sm ${formMode === 'controlled' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setFormMode('controlled')}
                  >
                    Controlled Form
                  </button>
                  <button
                    type="button"
                    className={`btn btn--sm ${formMode === 'uncontrolled' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setFormMode('uncontrolled')}
                  >
                    Uncontrolled Form
                  </button>
                </div>
              </div>

              {formMode === 'controlled' ? (
                <ControlledRegistrationForm
                  existingRecords={labRegistrations}
                  onRegisterStudent={handleLabRegister}
                />
              ) : (
                <UncontrolledRegistrationForm
                  existingRecords={labRegistrations}
                  onRegisterStudent={handleLabRegister}
                />
              )}
            </section>

            <RegisteredStudents records={labRegistrations} />
          </div>
        )}

        {activeTab === 'hoc-render' && (
          <div className="page-stack" data-testid="lab-panel-hoc-render">
            <HocDemo
              students={filteredHocStudents}
              allStudentsCount={sampleStudents.length}
              studentDepartments={departmentOptions}
              selectedStudentDept={selectedDept}
              onStudentDeptChange={setSelectedDept}
              hasStudentFilter={selectedDept !== ALL_DEPARTMENTS}
              onClearStudentFilter={() => setSelectedDept(ALL_DEPARTMENTS)}
              studentListRef={studentListRef}
              courses={sampleCourses}
            />
            <RenderPropsDemo students={sampleStudents} courses={sampleCourses} />
            <PatternComparison />
          </div>
        )}

        {activeTab === 'context-router' && (
          <section className="panel-card" data-testid="lab-panel-context-router">
            <h2 className="panel-title">Context API &amp; React Router Overview (Days 20–21)</h2>
            <p className="panel-subtitle">
              Live snapshot read directly from the active EduManage providers. No prop drilling is
              required across nested routes.
            </p>
            <div className="summary-grid">
              <article className="summary-card">
                <p className="summary-label">AuthContext</p>
                <p className="summary-value summary-value--status">
                  {isAuthenticated ? user.name : 'Guest'}
                </p>
                <p className="summary-detail">Simulated sessionStorage demo guard</p>
              </article>
              <article className="summary-card">
                <p className="summary-label">StudentContext</p>
                <p className="summary-value">{totalStudentCount}</p>
                <p className="summary-detail">API-backed student records</p>
              </article>
              <article className="summary-card">
                <p className="summary-label">CourseContext</p>
                <p className="summary-value">{totalCourseCount}</p>
                <p className="summary-detail">API-backed course records</p>
              </article>
            </div>
            <ul className="info-list">
              <li><strong>Nested layout:</strong> <code>StudentLayout</code> wraps <code>/students/*</code> using <code>&lt;Outlet /&gt;</code>, breadcrumbs, and shared summary counts.</li>
              <li><strong>Dynamic routes:</strong> <code>/students/:studentId</code> and <code>/students/:studentId/edit</code> read parameters via <code>useParams()</code>.</li>
              <li><strong>Protected route guard:</strong> <code>ProtectedRoute</code> preserves deep links and safely redirects back after login.</li>
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}

export default LearningLabPage
