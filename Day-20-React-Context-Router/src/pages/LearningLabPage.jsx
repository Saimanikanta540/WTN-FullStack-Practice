import { useRef, useState } from 'react'
import useStudents from '../hooks/useStudents.js'
import useCourses from '../hooks/useCourses.js'
import HocDemo from '../components/HocDemo.jsx'
import RenderPropsDemo from '../components/render-props/RenderPropsDemo.jsx'
import PatternComparison from '../components/PatternComparison.jsx'
import Counter from '../components/Counter.jsx'
import MarksCalculator from '../components/MarksCalculator.jsx'
import EventHandling from '../components/EventHandling.jsx'
import RefDemo from '../components/RefDemo.jsx'
import LifecycleDashboard from '../components/LifecycleDashboard.jsx'

const ALL_DEPARTMENTS = 'All Departments'

function LearningLabPage() {
  const { sampleStudents, departments } = useStudents()
  const { courses } = useCourses()

  const [selectedDept, setSelectedDept] = useState(ALL_DEPARTMENTS)
  const studentListRef = useRef(null)

  const departmentOptions = [ALL_DEPARTMENTS, ...departments]
  const filteredStudents =
    selectedDept === ALL_DEPARTMENTS
      ? sampleStudents
      : sampleStudents.filter((student) => student.department === selectedDept)

  return (
    <div className="page-stack" data-testid="learning-lab-page">
      <div className="section-header">
        <div>
          <p className="section-eyebrow">Public Route — /learning-lab</p>
          <h1 className="page-title">React Learning Lab</h1>
          <p className="section-subtitle">
            All earlier interactive exercises (HOC, Logger, Render Props, Pattern Comparison,
            Counter, Marks Calculator, Events, Refs, and Lifecycle) organized cleanly off the Home
            page.
          </p>
        </div>
        <span className="featured-pill">Days 16–19 Archive</span>
      </div>

      <HocDemo
        students={filteredStudents}
        allStudentsCount={sampleStudents.length}
        studentDepartments={departmentOptions}
        selectedStudentDept={selectedDept}
        onStudentDeptChange={setSelectedDept}
        hasStudentFilter={selectedDept !== ALL_DEPARTMENTS}
        onClearStudentFilter={() => setSelectedDept(ALL_DEPARTMENTS)}
        studentListRef={studentListRef}
        courses={courses}
      />

      <RenderPropsDemo students={sampleStudents} courses={courses} />
      <PatternComparison />
      <Counter />
      <MarksCalculator />
      <EventHandling />
      <RefDemo />
      <LifecycleDashboard />
    </div>
  )
}

export default LearningLabPage
