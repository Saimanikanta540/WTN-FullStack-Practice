import { useMemo } from 'react'
import { courses as initialCourses } from '../data/courses.js'
import { CourseContext } from './CourseContext.js'

function CourseProvider({ children }) {
  const value = useMemo(() => {
    const departments = [...new Set(initialCourses.map((course) => course.department))]
    const totalCredits = initialCourses.reduce((sum, course) => sum + course.credits, 0)

    return {
      courses: initialCourses,
      departments,
      totalCourses: initialCourses.length,
      totalCredits,
    }
  }, [])

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}

export default CourseProvider
