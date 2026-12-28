import { useContext } from 'react'
import { CourseContext } from '../context/CourseContext.js'

function useCourses() {
  const context = useContext(CourseContext)
  if (!context) {
    throw new Error('useCourses must be used within a CourseProvider.')
  }
  return context
}

export default useCourses
