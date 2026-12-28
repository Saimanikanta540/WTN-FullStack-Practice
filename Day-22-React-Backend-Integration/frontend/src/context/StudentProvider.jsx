import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StudentContext } from './StudentContext.js'
import {
  createStudent,
  deleteStudent as deleteStudentApi,
  getAllStudents,
  updateStudent as updateStudentApi,
} from '../api/studentApi.js'
import { isAbortError } from '../api/httpClient.js'

function getDepartmentLabel(department) {
  const trimmed = typeof department === 'string' ? department.trim() : ''
  return trimmed || 'Unassigned'
}

function StudentProvider({ children }) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [hasLoaded, setHasLoaded] = useState(false)
  const activeFetchRef = useRef(null)

  const refreshStudents = useCallback(async () => {
    if (activeFetchRef.current) {
      activeFetchRef.current.abort()
    }
    const controller = new AbortController()
    activeFetchRef.current = controller

    setLoading(true)
    setError(null)
    try {
      const data = await getAllStudents({ signal: controller.signal })
      if (!Array.isArray(data)) {
        throw new Error('Unexpected student list response format from server.')
      }
      setStudents(data)
      setHasLoaded(true)
      setLastUpdated(new Date().toISOString())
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
    refreshStudents()
    return () => {
      activeFetchRef.current?.abort()
    }
  }, [refreshStudents])

  const registerStudent = useCallback(
    async (payload) => {
      const created = await createStudent(payload)
      setStudents((prev) => [...prev, created])
      setError(null)
      setLastUpdated(new Date().toISOString())
      // Sync in background with authoritative backend list
      refreshStudents()
      return created
    },
    [refreshStudents],
  )

  const updateStudent = useCallback(
    async (studentId, payload) => {
      const updated = await updateStudentApi(studentId, payload)
      setStudents((prev) =>
        prev.map((item) => (String(item.studentId) === String(updated.studentId) ? updated : item)),
      )
      setError(null)
      setLastUpdated(new Date().toISOString())
      return updated
    },
    [],
  )

  const deleteStudent = useCallback(async (studentId) => {
    await deleteStudentApi(studentId)
    setStudents((prev) => prev.filter((item) => String(item.studentId) !== String(studentId)))
    setLastUpdated(new Date().toISOString())
  }, [])

  const findStudentByRouteId = useCallback(
    (routeId) => students.find((student) => String(student.studentId) === String(routeId)) ?? null,
    [students],
  )

  const departments = useMemo(() => {
    const unique = new Set()
    students.forEach((student) => {
      const dept = typeof student.department === 'string' ? student.department.trim() : ''
      if (dept) {
        unique.add(dept)
      }
    })
    return Array.from(unique).sort((a, b) => a.localeCompare(b))
  }, [students])

  const departmentCounts = useMemo(() => {
    const counts = {}
    students.forEach((student) => {
      const label = getDepartmentLabel(student.department)
      counts[label] = (counts[label] || 0) + 1
    })
    return counts
  }, [students])

  const value = useMemo(
    () => ({
      students,
      loading,
      error,
      hasLoaded,
      lastUpdated,
      totalStudentCount: students.length,
      departmentCount: departments.length,
      departments,
      departmentCounts,
      refreshStudents,
      registerStudent,
      updateStudent,
      deleteStudent,
      findStudentByRouteId,
    }),
    [
      students,
      loading,
      error,
      hasLoaded,
      lastUpdated,
      departments,
      departmentCounts,
      refreshStudents,
      registerStudent,
      updateStudent,
      deleteStudent,
      findStudentByRouteId,
    ],
  )

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export default StudentProvider
