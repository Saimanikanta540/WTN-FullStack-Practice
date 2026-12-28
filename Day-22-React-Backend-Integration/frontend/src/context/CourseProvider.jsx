import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CourseContext } from './CourseContext.js'
import { getAllCourses } from '../api/courseApi.js'
import { isAbortError } from '../api/httpClient.js'

function CourseProvider({ children }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [hasLoaded, setHasLoaded] = useState(false)
  const activeFetchRef = useRef(null)

  const refreshCourses = useCallback(async () => {
    if (activeFetchRef.current) {
      activeFetchRef.current.abort()
    }
    const controller = new AbortController()
    activeFetchRef.current = controller

    setLoading(true)
    setError(null)
    try {
      const data = await getAllCourses({ signal: controller.signal })
      if (!Array.isArray(data)) {
        throw new Error('Unexpected course list response format from server.')
      }
      setCourses(data)
      setHasLoaded(true)
      return { success: true, data }
    } catch (err) {
      if (isAbortError(err)) {
        return { success: false, aborted: true }
      }
      setError(err)
      setHasLoaded(true)
      return { success: false, error: err }
    } finally {
      if (activeFetchRef.current === controller) {
        activeFetchRef.current = null
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    refreshCourses()
    return () => {
      activeFetchRef.current?.abort()
    }
  }, [refreshCourses])

  const value = useMemo(
    () => ({
      courses,
      loading,
      error,
      hasLoaded,
      totalCourseCount: courses.length,
      refreshCourses,
    }),
    [courses, loading, error, hasLoaded, refreshCourses],
  )

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}

export default CourseProvider
